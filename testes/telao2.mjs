import {boot,page,enter,errs} from './lib.mjs';const b=await boot();const w=ms=>new Promise(r=>setTimeout(r,ms));
const falsa=()=>{navigator.mediaDevices.getDisplayMedia=async o=>{const c=document.createElement('canvas');c.width=2560;c.height=1440;const g=c.getContext('2d');let n=0;const d=()=>{if(window.__parada)return;g.fillStyle='#fff';g.fillRect(0,0,2560,1440);g.fillStyle='#111';g.font='22px sans-serif';for(let y=0;y<44;y++)g.fillText('Linha '+y+' texto pequeno pra conferir a nitidez da tela compartilhada em 2K '.repeat(2),30,60+y*31);g.fillStyle='#e33';g.fillRect((n++*20)%2500,10,40,20)};d();setInterval(d,120);const s=c.captureStream(10);const ac=new AudioContext(),o1=ac.createOscillator(),dd=ac.createMediaStreamDestination();o1.connect(dd);o1.start();s.addTrack(dd.stream.getAudioTracks()[0]);return s}};
const A=await page(b,'A',{ctx:{viewport:{width:320,height:180}}});await A.evaluate(falsa);await A.waitForFunction(()=>window.__ok,null,{timeout:120000,polling:500});await enter(A,'Verdex');
const N=+(process.argv[2]||2),B=[];for(let i=0;i<N;i++){const p=await page(b,'B'+i,{slow:i>0,ctx:{viewport:{width:i?160:480,height:i?90:270}}});await p.waitForFunction(()=>window.__ok,null,{timeout:120000,polling:500});await enter(p,'V'+i);B.push(p)}
await A.waitForFunction(n=>[...__sdb.people.values()].filter(p=>p.av).length===n,N,{timeout:60000,polling:500});await w(3000);

const st=async t=>{const a=await A.evaluate(()=>{const T=__sdb.transm;return T?JSON.stringify({codec:T.codec,placa:T.placa,L:T.L,g:+T.ganho.toFixed(2),V:[...T.V].map(v=>[v.h,v.ok,v.chave,v.teto,v.c.dataChannel?.bufferedAmount].join('/'))}):'sem transm'});const v=await Promise.all(B.map(p=>p.evaluate(()=>{const q=tvVideo.getVideoPlaybackQuality();return tvVideo.videoWidth+'x'+tvVideo.videoHeight+' q'+q.totalVideoFrames+' som'+(tvVideo.srcObject?.getAudioTracks().length||0)+' '+tvRes.textContent})));console.log(t,a,'| chega',v.join(' | '))};

await A.evaluate(()=>{const S=__sdb;S.go(2.4,.05,-12,-1.57);S.usa({t:'pc',id:15});pcMostra.click()});for(const p of B)await p.evaluate(()=>__sdb.go(0.9,.05,-13.6,-1.2));
const pc=()=>Promise.all(B.map(p=>p.evaluate(()=>[...__sdb.people.values()].map(p=>Object.entries(p.pcS||{}).map(([k,v])=>k+':'+v.getTracks().map(t=>t.kind).join('+')).join()).join(' '))));
for(let k=0;k<8;k++){await w(3000);console.log(JSON.stringify(await pc()));if(k%3==2)await st('telão')}
await B[0].screenshot({path:'tk4.png'});await A.evaluate(()=>__sdb.usa({t:'pc',id:15}));await w(2500);console.log('parou',JSON.stringify(await pc()));
// tv com 3 pessoas
await A.evaluate(()=>shareScreen.click());for(const p of B)await p.evaluate(()=>{__sdb.go(-7,.05,0,1.57);tv.style.visibility='visible'});
for(let k=0;k<5;k++){await w(4000);await st('tv '+k)}
console.log([...new Set(errs)].filter(e=>!/stall|no image data|parallel/.test(e)).slice(0,10));process.exit()