import {boot,errs} from './lib.mjs';import {launch} from './lib2.mjs';import * as L from './lib.mjs';import fs from 'fs';import crypto from 'crypto';import Turn from 'node-turn';
const IP='192.0.2.2';const user='1',pass='x';
// servidor TURN local que aceita a senha temporária gerada pelo site
const srv=new Turn({authMech:'long-term',credentials:{},listeningIps:[IP],relayIps:[IP],listeningPort:3478,minPort:50000,maxPort:50400});srv.start();
const b=await boot();const b2=await launch();const w=ms=>new Promise(r=>setTimeout(r,ms));
let mode='sem';
const prep=async(br,n,opt)=>{const p=await L.page(br,n,opt);return p};
const orig=fs.readFileSync('/home/claude/site/index.html','utf8');
// cada cenário serve uma variação: só-retransmissor simula rede fechada
import http from 'http';
const serve=(port,relay)=>http.createServer((q,r)=>{r.setHeader('content-type','text/html; charset=utf-8');r.end(orig.replace('const PEER_OPTIONS = {};',`const PEER_OPTIONS = {host:"localhost",port:9001,path:"/",secure:false,get config(){return {iceServers:${relay?'iceServers.filter(s=>s.credential).map(s=>({...s,urls:"turn:'+IP+':3478"}))':'[]'},iceTransportPolicy:"relay"}}};`))}).listen(port,'127.0.0.1');
serve(9100,false);serve(9101,true);
const go=async(port,tag)=>{const A=await L.page(b,'A'+tag,{ctx:{viewport:{width:500,height:300}}}),B=await L.page(b2,'B'+tag,{ctx:{viewport:{width:500,height:300}}});for(const p of[A,B])await p.goto(`http://localhost:${port}/#sala`,{timeout:90000});
await L.enter(A,'Verdex');const u=await A.evaluate(()=>new Promise(async r=>{r(1)}));await L.enter(B,'Amigo');return [A,B]};
const [A,B]=await go(9100,'1');for(let i=0;i<14;i++){await w(3000);if(!(await A.isHidden('#warn')))break}
console.log('rede fechada, sem retransmissor:',await A.textContent('#count'),'|',await A.isHidden('#warn')?'sem aviso':await A.textContent('#warn'),'|',await B.isHidden('#warn')?'B sem aviso':await B.textContent('#warn'));await B.screenshot({path:'r1.png'});
await A.context().close();await B.context().close();
// credencial: descobre a que o site gera e cadastra no TURN local
const h=(u)=>crypto.createHmac('sha1','openrelayprojectsecret').update(u).digest('base64');const now=Math.floor(Date.now()/1000)+86400;for(let i=-5;i<240;i++)srv.addUser(String(now+i),h(String(now+i)));
const [C,D]=await go(9101,'2');for(let i=0;i<14;i++){await w(2000);if((await C.textContent('#count'))==='2 de 12')break}await w(3000);
console.log('rede fechada, com retransmissor:',await C.textContent('#count'),await D.textContent('#count'),await C.isHidden('#warn'),'voz',await C.evaluate(async()=>{const p=[...__sdb.people.values()][0];const st=await p.call.peerConnection.getStats();let pair,o=[];st.forEach(s=>{if(s.type==='inbound-rtp')o.push(s.packetsReceived);if(s.type==='candidate-pair'&&s.nominated)pair=st.get(s.localCandidateId).candidateType});return [pair,o,p.level.toFixed(2)]}));
console.log(errs.filter(e=>!/stall/.test(e)).slice(0,8));process.exit()
