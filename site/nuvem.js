/* Contas, servidor, conversas e casa salvos no Firebase. A configuração abaixo é pública por natureza: quem protege os dados são as regras do banco (firestore.rules). */
import {initializeApp} from './firebase-app.js';
import {initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,sendPasswordResetEmail,sendEmailVerification,reload} from './firebase-auth.js';
import {initializeFirestore,memoryLocalCache,doc,getDoc,getDocs,setDoc,addDoc,updateDoc,deleteDoc,collection,query,where,orderBy,limit,writeBatch,serverTimestamp,onSnapshot,Timestamp,Bytes} from './firebase-firestore.js';
const app=initializeApp({apiKey:'AIzaSyDxvKfhMRC9PQsb0haV1ZDZUQi76aCStvM',authDomain:'sdb-world.firebaseapp.com',projectId:'sdb-world',storageBucket:'sdb-world.firebasestorage.app',messagingSenderId:'265182660753',appId:'1:265182660753:web:d1ff089e34e7db26479730'});
const auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence]}), db=initializeFirestore(app,{localCache:memoryLocalCache()}); auth.languageCode='pt-BR';
const eu=()=>auth.currentUser?.uid, D=(...p)=>doc(db,...p), agora=serverTimestamp, ms=t=>t?.toMillis?.()||0;
/* escuta ao vivo; se cair por permissão, avisa quem pediu */
const ouve=(q,f,ruim)=>onSnapshot(q,f,e=>{ console.warn('escuta',e.code); ruim?.(e); });
/* ---- conta ---- */
export const observa=f=>onAuthStateChanged(auth,u=>f(u?{uid:u.uid,email:u.email,ok:u.emailVerified}:null));
export const cria=async(mail,senha)=>{ const c=await createUserWithEmailAndPassword(auth,mail,senha); return c.user.uid; };
export const entra=async(mail,senha)=>(await signInWithEmailAndPassword(auth,mail,senha)).user.uid;
export const sai=()=>signOut(auth);
export const esqueci=mail=>sendPasswordResetEmail(auth,mail);
export const mandaVerifica=()=>sendEmailVerification(auth.currentUser);
export async function confere(){ const u=auth.currentUser; if(!u) return false; await reload(u); if(!auth.currentUser?.emailVerified) return false; await auth.currentUser.getIdToken(true); return true; }
/* ---- perfil ---- */
export async function perfil(){ const d=await getDoc(D('usuarios',eu())); return d.exists()?d.data():null; }
export async function livre(usuario){ const d=await getDoc(D('nomes',usuario)); return !d.exists()||d.data().uid===eu(); }
export async function salvaPerfil(p,antes){ const b=writeBatch(db); b.set(D('usuarios',eu()),{nome:p.nome,usuario:p.usuario,foto:p.foto||'',p:p.p,mudou:agora()}); if(antes!==p.usuario){ if(antes) b.delete(D('nomes',antes)); b.set(D('nomes',p.usuario),{uid:eu()}); } await b.commit(); }
export const ouvePessoas=f=>ouve(collection(db,'usuarios'),s=>f(s.docChanges().map(c=>{ const x=c.doc.data(); return {uid:c.doc.id,sai:c.type==='removed',nome:x.nome,usuario:x.usuario,foto:x.foto,p:x.p}; })));
/* ---- servidor: cargos, canais e o que vale pra cada pessoa ---- */
/* o banco não avisa de novo quando confirma uma mudança feita aqui: tem que valer já no primeiro aviso */
export const ouveServidor=(f,ruim)=>ouve(D('servidor','geral'),s=>f(s.exists()?s.data():null),ruim);
export const salvaServidor=o=>setDoc(D('servidor','geral'),o);
export const ouveFichas=(f,ruim)=>ouve(collection(db,'fichas'),s=>f(s.docChanges().map(c=>({uid:c.doc.id,sai:c.type==='removed',...c.doc.data()}))),ruim);
export const ouveMinha=f=>ouve(D('fichas',eu()),s=>f(s.exists()?s.data():null));
export const minhaFicha=async()=>{ const d=await getDoc(D('fichas',eu())); return d.exists()?d.data():null; };
export const poeFicha=(uid,o)=>setDoc(D('fichas',uid),{cargos:o.cargos||[],mudo:!!o.mudo,surdo:!!o.surdo,ban:!!o.ban,por:eu(),quando:agora()});
export const ouveOrdem=f=>ouve(D('ordens',eu()),s=>{ if(s.exists()) f({...s.data(),quando:ms(s.data({serverTimestamps:'estimate'}).quando)}); });
export const ordena=(uid,o)=>setDoc(D('ordens',uid),{...o,por:eu(),quando:agora()});
export const anota=o=>addDoc(collection(db,'registro'),{uid:eu(),o,t:agora()});
export const registros=async n=>(await getDocs(query(collection(db,'registro'),orderBy('t','desc'),limit(n)))).docs.map(d=>({uid:d.data().uid,o:d.data().o,t:ms(d.data().t)}));
/* ---- banidos: o IP e o aparelho viram um código, o número nunca é guardado ---- */
export const poeAcesso=(ip,ap,termos)=>setDoc(D('acesso',eu()),{ip,ap,termos,quando:agora()});
export const acessoDe=async uid=>{ const d=await getDoc(D('acesso',uid)); return d.exists()?d.data():null; };
export const barrado=async c=>(await getDoc(D('barrados',c))).exists();
export const barra=(c,uid)=>setDoc(D('barrados',c),{uid,por:eu(),quando:agora()});
export async function libera(uid){ const r=await getDocs(query(collection(db,'barrados'),where('uid','==',uid))); for(const d of r.docs) await deleteDoc(d.ref); }
/* ---- mensagens: canal do servidor ou conversa privada ---- */
const caixa=c=>c.startsWith('dm:')?collection(db,'privadas',c.slice(3),'msgs'):collection(db,'canais',c,'msgs');
const msg=d=>{ const x=d.data({serverTimestamps:'estimate'}); return {id:d.id,uid:x.uid,nome:x.nome,usuario:x.usuario,texto:x.texto||'',img:x.img||'',sens:x.sens||'',anexo:x.anexo||null,bot:!!x.bot,apagada:!!x.apagada,t:ms(x.t),mod:ms(x.mod),indo:d.metadata.hasPendingWrites}; };
export const ultimas=async(c,n)=>(await getDocs(query(caixa(c),orderBy('t','desc'),limit(n)))).docs.map(msg);
export const velhas=async()=>(await getDocs(query(collection(db,'chat'),orderBy('t'),limit(300)))).docs.map(msg);
export const antigas=async(c,t,n)=>(await getDocs(query(caixa(c),where('t','<',Timestamp.fromMillis(t)),orderBy('t','desc'),limit(n)))).docs.map(msg);
export const escuta=(c,desde,f,ruim)=>onSnapshot(query(caixa(c),where('mod','>',Timestamp.fromMillis(desde)),orderBy('mod')),s=>f(s.docChanges().filter(x=>x.type!=='removed').map(x=>msg(x.doc))),e=>{ console.warn('canal',c,e.code); ruim?.(e); });
export const marcaPrivada=par=>setDoc(D('privadas',par),{dois:par.split('_'),t:agora()});
export const ouvePrivadas=f=>ouve(query(collection(db,'privadas'),where('dois','array-contains',eu())),s=>f(s.docs.map(d=>({par:d.id,t:ms(d.data({serverTimestamps:'estimate'}).t)}))));
export const novoId=c=>doc(caixa(c)).id;
export const manda=(c,o,p)=>setDoc(o.id?doc(caixa(c),o.id):doc(caixa(c)),{uid:eu(),nome:p.nome,usuario:p.usuario,texto:o.texto||'',...(o.img?{img:o.img}:{}),...(o.sens?{sens:o.sens}:{}),...(o.anexo?{anexo:o.anexo}:{}),...(o.bot?{bot:true}:{}),t:agora(),mod:agora()});
export const apaga=(c,id)=>updateDoc(doc(caixa(c),id),{texto:'',img:'',apagada:true,mod:agora()});
/* áudio e vídeo: pedaços de até 950 mil bytes embaixo da mensagem */
const pedacos=(c,id)=>collection(doc(caixa(c),id),'partes');
export const poeParte=(c,id,i,b)=>setDoc(doc(pedacos(c,id),String(i)),{b:Bytes.fromUint8Array(b),uid:eu()});
export const partes=async(c,id)=>(await getDocs(pedacos(c,id))).docs.sort((a,b)=>a.id-b.id).map(d=>d.data().b.toUint8Array());
export const tiraPartes=async(c,id,n)=>{ for(let i=0;i<n;i++) await deleteDoc(doc(pedacos(c,id),String(i))).catch(()=>{}); };
/* ---- amizade ---- */
export const ouveAmigos=f=>ouve(query(collection(db,'amizades'),where('dois','array-contains',eu())),s=>f(s.docs.map(d=>({id:d.id,...d.data()}))));
const par=u=>[eu(),u].sort();
export const pedeAmizade=u=>setDoc(D('amizades',par(u).join('_')),{dois:par(u),de:eu(),ok:false});
export const aceita=u=>updateDoc(D('amizades',par(u).join('_')),{ok:true});
export const desfaz=u=>deleteDoc(D('amizades',par(u).join('_')));
/* ---- moedinhas da SDBzinha ---- */
export const carteira=async uid=>{ const d=await getDoc(D('carteiras',uid)); return d.exists()?{moedas:d.data().moedas,dia:ms(d.data().dia)}:null; };
export const poeCarteira=(moedas,ganhou)=>ganhou?setDoc(D('carteiras',eu()),{moedas,dia:agora()}):updateDoc(D('carteiras',eu()),{moedas});
export const ricos=async n=>(await getDocs(query(collection(db,'carteiras'),orderBy('moedas','desc'),limit(n)))).docs.map(d=>({uid:d.id,moedas:d.data().moedas}));
/* ---- casa ---- */
export const casaPoe=(k,v,ts,de)=>setDoc(D('casa',k),{v:JSON.stringify(v),ts,de});
export async function casaDesde(ts){ const r=await getDocs(query(collection(db,'casa'),where('ts','>',ts),orderBy('ts'),limit(1500))); return r.docs.map(d=>{ const x=d.data(); let v=null; try{ v=JSON.parse(x.v); }catch{} return [d.id,v,x.ts,x.de]; }); }
