import {boot,page,enter,errs} from './lib.mjs';const b=await boot();const {launch}=await import('./lib2.mjs');const bs=[b,await launch(),await launch(),await launch()];const w=ms=>new Promise(r=>setTimeout(r,ms));const P=[];
const V={ctx:{viewport:{width:200,height:150}},slow:true};
for(let i=0;i<12;i++)P.push(await page(bs[i%4],i,V));console.log('carregou');
await Promise.all(P.map((p,i)=>(async()=>{await w(i*300);await p.fill('#name','P'+i);await p.evaluate(()=>enter.click())})()));
const c=()=>Promise.all(P.map(p=>p.evaluate(()=>[document.getElementById('count').textContent.split(' ')[0],[...__sdb.people.values()].filter(x=>x.call?.peerConnection?.connectionState==='connected'&&x.stream).length].join('/'))));
const t=Date.now();let r;do{await w(3000);r=await c();if((Date.now()-t)%9000<3000){console.log(r.join(' '));if(Date.now()-t>25000&&!globalThis.dd){globalThis.dd=1;console.log(await P[11].evaluate(()=>JSON.stringify([...__sdb.people.values()].map(p=>[p.id.slice(-2),p.open,p.dialed,p.conn.peerConnection?.iceConnectionState,p.conn.peerConnection?.signalingState,p.conn.dataChannel?.readyState]))))}}}while(r.some(x=>x!=='12/11')&&Date.now()-t<120000);console.log(((Date.now()-t)/1000)|0,'s',r.join(' '));
const x=await page(b,'x',V);await x.fill('#name','X');await x.evaluate(()=>enter.click());await w(8000);console.log('13a:',await x.textContent('#status'));await x.close();
await P[3].context().close();const t2=Date.now();do{await w(2000);r=await Promise.all(P.filter((_,i)=>i!=3).map(p=>p.textContent('#count')))}while(r.some(q=>q!=='11 de 12')&&Date.now()-t2<60000);console.log('queda',(Date.now()-t2)/1000|0,new Set(r));
P[3]=await page(b,'n',V);await P[3].fill('#name','Novo');await P[3].evaluate(()=>enter.click());await w(15000);console.log('volta',(await c()).join(' '));
console.log([...new Set(errs)].filter(e=>!/GPU stall/.test(e)).slice(0,10));process.exit()
