import fs from 'fs';const src=fs.readFileSync('tela3.mjs','utf8');const i=src.indexOf("await A.evaluate(()=>shareScreen.click());"),j=src.indexOf("await A.evaluate(()=>{const S=__sdb;S.go(2.4");
let t=src.slice(0,i)+src.slice(i,src.indexOf("await B[0].evaluate(()=>__sdb.go(-7,.05,0,1.57))")).replace("await A.evaluate(()=>shareScreen.click());","")+`
await A.evaluate(()=>{const S=__sdb;S.go(2.4,.05,-12,-1.57);S.usa({t:'pc',id:15});pcMostra.click()});for(const p of B)await p.evaluate(()=>__sdb.go(0.9,.05,-13.6,-1.2));
const pc=()=>Promise.all(B.map(p=>p.evaluate(()=>[...__sdb.people.values()].map(p=>Object.entries(p.pcS||{}).map(([k,v])=>k+':'+v.getTracks().map(t=>t.kind).join('+')).join()).join(' '))));
for(let k=0;k<8;k++){await w(3000);console.log(JSON.stringify(await pc()));if(k%3==2)await st('telão')}
await B[0].screenshot({path:'tk4.png'});await A.evaluate(()=>__sdb.usa({t:'pc',id:15}));await w(2500);console.log('parou',JSON.stringify(await pc()));
// tv com 3 pessoas
await A.evaluate(()=>shareScreen.click());for(const p of B)await p.evaluate(()=>{__sdb.go(-7,.05,0,1.57);tv.style.visibility='visible'});
for(let k=0;k<5;k++){await w(4000);await st('tv '+k)}
console.log([...new Set(errs)].filter(e=>!/stall|no image data|parallel/.test(e)).slice(0,10));process.exit()`;
t=t.replace("width:i?160:1280,height:i?90:720","width:i?160:480,height:i?90:270");fs.writeFileSync('telao2.mjs',t);
