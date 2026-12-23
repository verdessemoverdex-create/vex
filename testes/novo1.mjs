import {boot,page,errs} from './lib.mjs';import {banco,liga,DONO} from './banco.mjs';const b=await boot(),bd=banco();const w=ms=>new Promise(r=>setTimeout(r,ms));process.env.CONTA='1';
const pg=async(n,v,x={})=>{const c=await b.newContext({viewport:v,permissions:['microphone','camera'],...x});c.ip=x.ip;await liga(c);return page(b,n,{context:c})};
const A=await pg('A',{width:1280,height:720});await A.waitForFunction(()=>!ctForm.hidden,null,{timeout:20000});await w(500);await A.screenshot({path:'n1.png'});
await A.click('[data-ct=criar]');await w(200);await A.screenshot({path:'n2.png'});
await A.fill('#ctNomeN','Verdex');await A.fill('#ctUserN','verdessemo');await A.fill('#ctMail','dono@teste.com');await A.fill('#ctSenha','segredo1');await A.click('#ctVai');await w(400);console.log('sem aceitar:',await A.evaluate(()=>ctMsg.textContent));
await A.check('#ctOk');await A.click('#ctVai');await A.waitForFunction(()=>!ctVerifica.hidden,null,{timeout:8000});await w(300);await A.screenshot({path:'n3.png'});console.log('verifica',await A.evaluate(()=>vfMail.textContent));bd.confirma('dono@teste.com');await A.click('#vfJa');
await A.waitForFunction(()=>!game.hidden,null,{timeout:30000}).catch(()=>console.log('não entrou'));await w(300);await A.screenshot({path:'n4.png'});await w(2500);await A.screenshot({path:'n5.png'});
console.log([...new Set(errs)].filter(e=>!/stall|parallel|no image|ERR_TUNNEL|Failed to load/.test(e)).slice(0,14));
console.log('estado',await A.evaluate(()=>JSON.stringify({s3:document.documentElement.className,my:__sdb.myCall,canais:Object.keys(__sdb.S.canais),msg:msg.disabled,aviso:toast.textContent})));
console.log('negados',bd.negados);console.log([...bd.B.keys()].join(' '));
console.log([...new Set(errs)].filter(e=>!/stall|parallel|no image|ERR_TUNNEL|Failed to load/.test(e)).slice(0,14));process.exit()
