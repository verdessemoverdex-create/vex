/* Contas, perfil, chat e casa salvos no Firebase. A configuração abaixo é pública por natureza: quem protege os dados são as regras do banco (firestore.rules). */
import {initializeApp} from './firebase-app.js';
import {initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,sendPasswordResetEmail} from './firebase-auth.js';
import {getFirestore,doc,getDoc,getDocs,setDoc,addDoc,collection,query,where,orderBy,limit,writeBatch,serverTimestamp,Timestamp} from './firebase-firestore-lite.js';
const app=initializeApp({apiKey:'AIzaSyDxvKfhMRC9PQsb0haV1ZDZUQi76aCStvM',authDomain:'sdb-world.firebaseapp.com',projectId:'sdb-world',storageBucket:'sdb-world.firebasestorage.app',messagingSenderId:'265182660753',appId:'1:265182660753:web:d1ff089e34e7db26479730'});
const auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence]}), db=getFirestore(app); auth.languageCode='pt-BR';
const eu=()=>auth.currentUser?.uid;
export const observa=f=>onAuthStateChanged(auth,u=>f(u?{uid:u.uid,email:u.email}:null));
export const cria=async(mail,senha)=>(await createUserWithEmailAndPassword(auth,mail,senha)).user.uid;
export const entra=async(mail,senha)=>(await signInWithEmailAndPassword(auth,mail,senha)).user.uid;
export const sai=()=>signOut(auth);
export const esqueci=mail=>sendPasswordResetEmail(auth,mail);
export async function perfil(){ const d=await getDoc(doc(db,'usuarios',eu())); return d.exists()?d.data():null; }
export async function livre(usuario){ const d=await getDoc(doc(db,'nomes',usuario)); return !d.exists()||d.data().uid===eu(); }
export async function salvaPerfil(p,antes){ const b=writeBatch(db); b.set(doc(db,'usuarios',eu()),{nome:p.nome,usuario:p.usuario,foto:p.foto||'',p:p.p,mudou:serverTimestamp()}); if(antes!==p.usuario){ if(antes) b.delete(doc(db,'nomes',antes)); b.set(doc(db,'nomes',p.usuario),{uid:eu()}); } await b.commit(); }
export const manda=(texto,p)=>addDoc(collection(db,'chat'),{uid:eu(),nome:p.nome,usuario:p.usuario,texto,t:serverTimestamp()});
const msgs=r=>r.docs.map(d=>{ const x=d.data(); return {id:d.id,uid:x.uid,nome:x.nome,usuario:x.usuario,texto:x.texto,t:x.t?.toMillis?.()||0}; }).reverse();
export const ultimas=async n=>msgs(await getDocs(query(collection(db,'chat'),orderBy('t','desc'),limit(n))));
export const depois=async(ts,n)=>msgs(await getDocs(query(collection(db,'chat'),where('t','>',Timestamp.fromMillis(ts)),orderBy('t','desc'),limit(n))));
export async function membros(){ const r=await getDocs(query(collection(db,'usuarios'),limit(80))); return r.docs.map(d=>{ const x=d.data(); return {uid:d.id,nome:x.nome,usuario:x.usuario,foto:x.foto,p:x.p}; }); }
export const casaPoe=(k,v,ts,de)=>setDoc(doc(db,'casa',k),{v:JSON.stringify(v),ts,de});
export async function casaDesde(ts){ const r=await getDocs(query(collection(db,'casa'),where('ts','>',ts),orderBy('ts'),limit(1500))); return r.docs.map(d=>{ const x=d.data(); let v=null; try{ v=JSON.parse(x.v); }catch{} return [d.id,v,x.ts,x.de]; }); }
