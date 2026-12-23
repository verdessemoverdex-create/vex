import {boot,page,errs} from './lib.mjs';import {banco,liga,DONO} from './banco.mjs';process.env.CONTA='1';const b=await boot(),bd=banco();const w=ms=>new Promise(r=>setTimeout(r,ms));const fim=async()=>{console.log('negados',[...new Set(bd.negados)]);console.log([...new Set(errs)].filter(e=>!/stall|parallel|no image|ERR_TUNNEL|Failed to load|Service Worker/.test(e)).slice(0,14));process.exit()};
process.on('unhandledRejection',e=>{console.log('ERRO',String(e.stack||e).slice(0,500));fim()});
const pg=async(n,v,x={})=>{const c=await b.newContext({viewport:v,permissions:['microphone','camera'],...x});c.ip=x.ip;await liga(c);return page(b,n,{context:c})};
const conta=async(p,nome,mail)=>{await p.waitForFunction(()=>!ctForm.hidden,null,{timeout:20000});await p.evaluate(()=>document.querySelector('[data-ct=criar]').click());await p.fill('#ctNomeN',nome);await p.fill('#ctMail',mail);await p.fill('#ctSenha','segredo1');await p.evaluate(()=>{ctOk.checked=true;ctVai.click()});await p.waitForFunction(()=>!ctVerifica.hidden,null,{timeout:8000});bd.confirma(mail);await p.evaluate(()=>vfJa.click());await p.waitForFunction(()=>!game.hidden,null,{timeout:30000});await w(1200)};
const manda=(p,t)=>p.evaluate(t=>{msg.value=t;say.requestSubmit()},t),log=p=>p.evaluate(()=>[...document.querySelectorAll('#log .ms')].map(e=>e.innerText.replace(/\s+/g,' ')).slice(-6)),toc=p=>p.evaluate(()=>toast.hidden?'':toast.textContent);
const A=await pg('A',{width:1280,height:720},{ip:'9.9.9.1'}),B=await pg('B',{width:1280,height:720},{ip:'9.9.9.2'}),M=await pg('M',{width:390,height:844},{hasTouch:true,isMobile:true,deviceScaleFactor:1,ip:'9.9.9.3'});
await conta(A,'Verdex','dono@teste.com');await conta(B,'Benê do Grande','bene@teste.com');await conta(M,'Lucas','lucas@teste.com');await w(1500);
console.log('pessoas',await A.evaluate(()=>membrosL.innerText.replace(/\s+/g,' ')));
await manda(B,'salve galera https://twitch.tv/verd3ssemo');await w(500);await manda(M,'@everyone todo mundo aqui');await w(400);console.log('everyone sem cargo:',await toc(M));await manda(M,'cheguei');await w(700);console.log('A lê',await log(A));
const uB=await A.evaluate(()=>[...__sdb.membros].find(x=>x[1].nome.startsWith('Ben'))[0]),uM=await A.evaluate(()=>[...__sdb.membros].find(x=>x[1].nome==='Lucas')[0]);
console.log('B vê a Toca?',await B.evaluate(()=>callLista.innerText.includes('Toca')),'| dono vê',await A.evaluate(()=>callLista.innerText.includes('Toca')));
await A.evaluate(u=>__sdb.abreFicha(u),uB);await w(300);await A.screenshot({path:'n6.png'});
const clica=(p,sel,t)=>p.evaluate(([s,t])=>{const b=[...document.querySelectorAll(s+' button')].find(b=>b.textContent.includes(t));if(!b)throw Error('sem botão '+t);b.click()},[sel,t]);
await clica(A,'#fichaC','SDB Companheiros');await w(900);console.log('B com cargo vê a Toca?',await B.evaluate(()=>callLista.innerText.includes('Toca')));await A.evaluate(()=>fichaX.click());
// call comum
const entra=(p,t)=>p.evaluate(t=>{const e=[...document.querySelectorAll('#callLista .cn')].find(e=>e.textContent.includes(t));if(!e)throw Error('sem call '+t);e.click()},t);
await entra(B,'Jogatina');await entra(M,'Jogatina');await w(4500);console.log('B na call',await B.evaluate(()=>[__sdb.myCall,document.querySelectorAll('.qd').length,peCall.textContent].join()));await B.screenshot({path:'n7.png'});await M.screenshot({path:'n8.png'});
console.log('som B<-M',await B.evaluate(()=>[...__sdb.people.values()].map(p=>p.name+':'+(p.lvl??p.vol??p.g?.gain?.value??'?')).join(' ')));
// moderação
await A.evaluate(u=>__sdb.abreFicha(u),uM);await clica(A,'#fichaC','Mutar');await w(900);console.log('M mutado:',await toc(M));await clica(A,'#fichaC','Desmutar');await w(600);await clica(A,'#fichaC','Tirar o áudio');await w(600);console.log('M surdo:',await toc(M));await clica(A,'#fichaC','Devolver');await w(600);
await A.evaluate(()=>{const s=document.querySelector('#fichaC select');s.value=[...s.options].find(o=>o.text.includes('React')).value;s.dispatchEvent(new Event('change'))});await w(1500);console.log('M movido:',await toc(M),await M.evaluate(()=>peCall.textContent));await A.evaluate(()=>fichaX.click());
await fim();
