import {boot,page,enter,errs} from './lib.mjs';const b=await boot();const w=ms=>new Promise(r=>setTimeout(r,ms));
const cx=async(v,x={})=>{const c=await b.newContext({viewport:v,permissions:['microphone','camera'],...x});await c.addInitScript(()=>{localStorage.setItem('sdb-leve','2');localStorage.setItem('sdb-call','1')});return c};
const A=await page(b,'A',{context:await cx({width:1100,height:620})}),B=await page(b,'B',{context:await cx({width:640,height:360})}),D=await page(b,'D',{context:await cx({width:640,height:360})});
await enter(A,'Verdex');await enter(B,'Bene');await enter(D,'gabes');for(const p of [A,B,D])await p.waitForFunction(()=>[...__sdb.people.values()].filter(p=>p.av?.ready&&p.stream).length===2,null,{timeout:90000,polling:300});await w(1500);
const est=(p,n)=>p.evaluate(()=>({casa:__sdb.myCall,topo:count.textContent,vejo:[...__sdb.people.values()].filter(q=>q.av.g.visible||(q.placed&&q.vz===__sdb.myCall)).map(q=>q.name),clima:__sdb.clima,tv:__sdb.tvAgora.mode+(__sdb.tvAgora.vid||''),porta1:__sdb.portas[0].aberta,placar:__sdb.placar.join('x'),vol:[...__sdb.people.values()].map(q=>q.name+' '+(q.gain?.gain.value||0).toFixed(2)).join()})).then(e=>console.log(n,JSON.stringify(e)));
// mexe na casa 1
await A.evaluate(()=>{__sdb.setTv({mode:'yt',vid:'dQw4w9WgXcQ',playing:true,time:0});document.querySelector('[data-clima=dia]').click()});await w(1500);for(const [p,n] of [[A,'A'],[B,'B'],[D,'D']])await est(p,n);
await B.evaluate(()=>__sdb.mudaCasa(2));await w(2500);await A.evaluate(()=>toast.hidden=false);console.log('aviso em A:',await A.evaluate(()=>toast.textContent),'| em B:',await B.evaluate(()=>toast.textContent));for(const [p,n] of [[A,'A'],[B,'B'],[D,'D']])await est(p,n);await B.screenshot({path:'h1.png'});
// B mexe na 2, D vai pra 2 e recebe o que está lá
await B.evaluate(()=>{__sdb.setTv({mode:'yt',vid:'aaaaaaaaaaa',playing:true,time:5});document.querySelector('[data-clima=chuva]').click();const p=__sdb.portas[0];__sdb.mudaPorta(0,!p.aberta,p.rev+1)});await w(600);await D.evaluate(()=>__sdb.mudaCasa(2));await w(3000);for(const [p,n] of [[A,'A'],[B,'B'],[D,'D']])await est(p,n);
// D volta pra 1: a TV e o tempo da 1 continuam
await D.evaluate(()=>__sdb.mudaCasa(1));await w(3000);await est(D,'D voltou');await est(A,'A');
// B sozinho mostra a tela na TV da 2; A e D não veem; A entra e vê; A sai e para de receber
await B.evaluate(()=>{navigator.mediaDevices.getDisplayMedia=async()=>{const c=document.createElement('canvas');c.width=1280;c.height=720;const g=c.getContext('2d');let n=0;setInterval(()=>{g.fillStyle='#24476b';g.fillRect(0,0,1280,720);g.fillStyle='#fff';g.font='700 110px sans-serif';g.fillText('RE4 do Bene '+n++,120,390)},100);return c.captureStream(20)};shareScreen.click()});await w(3000);
const saida=()=>B.evaluate(()=>[...__sdb.people.values()].map(q=>q.name+(q.out?.tela?' recebe':' nada')).join());console.log('tela da casa 2:',await saida());await A.evaluate(()=>{__sdb.mudaCasa(2)});await w(9000);console.log('A entrou:',await saida(),await A.evaluate(()=>tvVideo.videoWidth+'x'+tvVideo.videoHeight));await A.evaluate(()=>{__sdb.go(-6.7,.05,0,Math.PI/2);toast.hidden=true});await w(2500);await A.screenshot({path:'h2.png'});
await A.evaluate(()=>__sdb.mudaCasa(1));await w(2500);console.log('A saiu:',await saida());await est(A,'A na 1');await est(B,'B na 2');
// B vai embora com a tela ligada
await B.evaluate(()=>__sdb.mudaCasa(3));await w(2000);await est(B,'B na 3');await A.evaluate(()=>{moreBtn.click()});await w(700);await A.screenshot({path:'h3.png'});
console.log([...new Set(errs)].filter(e=>!/stall|parallel|no image|ERR_TUNNEL|Failed to load|Service Worker/.test(e)).slice(0,10));process.exit()
