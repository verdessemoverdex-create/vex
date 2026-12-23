import {chromium} from '/tmp/t/node_modules/playwright/index.mjs';import fs from 'fs';
const h=fs.readFileSync('/home/claude/srv/velho/index.html','utf8'),js=fs.readFileSync('/home/claude/srv/app.js','utf8');
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});const p=await b.newPage();
p.on('console',m=>console.log(m.text()));const corpo=await p.evaluate(h=>{const d=new DOMParser().parseFromString(h,'text/html'),$=i=>d.getElementById(i);const dentro=$('dentroApp').outerHTML;
for(const i of 'tv tvBar view join abreCasa casaBt irCasa callN top deitar dot hint mao campo chuta pula visor sinHud popPc popGel myCam stick popTv popGest popQuarto metricas popCam midia pcFrente leitor tvBtn gestBtn callBtn deitaBt'.split(' '))$(i)?.remove();
d.querySelectorAll('.so3d,script,style,link').forEach(e=>e.remove());$('ctForm').insertAdjacentHTML('afterbegin',dentro);
$('ctVerifica').innerHTML=`<h1>Confirme seu e-mail</h1><p>Mandamos um link pra <b id="vfMail"></b>. Toque nele e volte aqui: esta página continua sozinha.</p><div class="spam"><b>Não chegou? Olhe no spam.</b><p>O e-mail costuma cair na pasta de spam ou lixo eletrônico. Quando achar, toque em <b>Não é spam</b>, que os próximos chegam na caixa de entrada.</p></div><a class="btn primary" id="vfAbre" target="_blank" rel="noopener" hidden></a><button type="button" id="vfJa">Já confirmei</button><p id="vfMsg" role="status"></p><div class="row"><button type="button" class="lk" id="vfDeNovo">Mandar de novo</button><button type="button" class="lk" id="vfOutro">Usar outro e-mail</button></div>`;
const pes=$('pessoas').parentElement;pes.innerHTML='Sua cor<div id="pfCores"></div>';$('meuPerfil').closest('.row').insertAdjacentHTML('afterend','<button type="button" id="casa3" hidden>Abrir a casa em 3D (só você)</button>');
$('volGente').parentElement.querySelectorAll('p').forEach(e=>{if(/WASD|Rocketbox/.test(e.textContent))e.remove()});
$('callCopia').insertAdjacentHTML('beforebegin','<button type="button" class="bi baixa" id="insTopo" title="Instalar o app" aria-label="Instalar o app"></button>');$('casa3').insertAdjacentHTML('beforebegin','<div class="row"><button type="button" id="insMenu">Instalar o app</button><button type="button" id="avMenu">Ativar avisos</button></div>');$('avisos').insertAdjacentHTML('beforebegin','<div id="instalaJ" class="jan" hidden><article role="dialog" aria-label="Instalar o app"><button type="button" id="insX" class="bi" aria-label="Fechar"></button><div id="insC"></div></article></div>');const mais=$('popMore');mais.insertAdjacentHTML('beforeend','<p>Atalhos no computador: Ctrl Shift M muta o microfone, Ctrl Shift D para de ouvir.</p>');
const w=d.createTreeWalker(d.body,NodeFilter.SHOW_TEXT);while(w.nextNode())if(/\bcasa\b|3D|boneco|quarto/i.test(w.currentNode.textContent))console.log('texto:',w.currentNode.textContent.trim().slice(0,120));
return d.body.innerHTML.replace(/\n\s*\n+/g,'\n').trim()},h);
// estilos: só fica o que ainda tem uso
let css=[...h.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n');const ids=new Set([...corpo.matchAll(/id="([\w-]+)"/g)].map(m=>m[1])),tem=c=>new RegExp('(^|[^\\w-])'+c.replace(/[-]/g,'\\-')+'($|[^\\w-])').test(corpo+js);const memo=new Map(),vale=t=>{if(!memo.has(t))memo.set(t,t[0]==='#'?ids.has(t.slice(1)):['s3','sl'].includes(t.slice(1))||tem(t.slice(1)));return memo.get(t)};
const fora=[];const purga=s=>{let o='',i=0;while(i<s.length){const a=s.indexOf('{',i);if(a<0)break;const sel=s.slice(i,a).replace(/\/\*[\s\S]*?\*\//g,'').trim();let n=1,j=a+1;while(n&&j<s.length){if(s[j]==='{')n++;else if(s[j]==='}')n--;j++}const c=s.slice(a+1,j-1);if(/^@(media|supports)/.test(sel)){const x=purga(c);if(x.trim())o+=sel+'{'+x+'}\n'}else if(sel[0]==='@')o+=sel+'{'+c+'}\n';else{const S=sel.split(/,(?![^(]*\))/).map(x=>x.trim()).filter(x=>(x.replace(/:not\([^)]*\)/g,'').match(/[#.][A-Za-z_][\w-]*/g)||[]).every(vale)&&!/canvas/.test(x));if(S.length)o+=S.join(',')+'{'+c.trim()+'}\n';else fora.push(sel.slice(0,60))}i=j}return o};
const antes=css.length;css=purga(css);
css+=`.bi.baixa{--ic:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 4v11M7.5 10.500L12 15l4.500-4.500M5 19.500h14'/%3E%3C/svg%3E")}.bi[hidden]{display:none}#insC h2{margin:0 0 12px;font-size:21px;font-weight:800;padding-right:36px}#insC ol{margin:0;padding-left:22px;display:grid;gap:10px;line-height:1.45}
#toast{background:#2b171c;color:#fff;border:1px solid #ffffff26;border-radius:12px;padding:12px 16px;width:max-content;max-width:min(420px,calc(100vw - 24px));font-weight:500;line-height:1.35;box-shadow:0 8px 30px #000a}@media(max-width:860px){#toast{top:62px}}
#home .spam{border:1px solid #e0142f;border-radius:12px;padding:14px 16px;background:#e0142f1f;text-align:left}#home .spam p{text-align:left;margin-top:4px;font-size:14.500px;color:#f0dcde}#home a.btn{display:block;text-align:center;text-decoration:none}#home #ctVerifica .row{display:flex;justify-content:center;gap:22px}
#pfCores{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}#pfCores button{height:38px;padding:0;border-radius:10px}#pfCores button[aria-pressed=true]{outline:3px solid #fff;outline-offset:2px}
.cfgP .row{display:flex;gap:8px;margin-bottom:12px}.cfgP .tab{overflow-x:auto}.cfgP table{border-collapse:collapse;width:100%;min-width:420px;font-variant-numeric:tabular-nums}.cfgP th,.cfgP td{text-align:right;padding:10px 12px;border-bottom:1px solid #ffffff14}.cfgP th:first-child,.cfgP td:first-child{text-align:left}.cfgP th{color:var(--dim);font-weight:500;font-size:13px}
`;
const cab=`<!doctype html>
<html lang="pt-BR" class="s3 sl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="#000000"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="SDB World"><meta name="apple-mobile-web-app-status-bar-style" content="black">
<link rel="manifest" href="app.webmanifest"><link rel="icon" href="icone.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="icone-180.png">
<link rel="preload" href="fonte/archivo.woff2" as="font" type="font/woff2" crossorigin><link rel="modulepreload" href="app.js?v=__APP__"><link rel="modulepreload" href="conta/nuvem.js?v=__NUVEM__"><link rel="modulepreload" href="conta/firebase-app.js"><link rel="modulepreload" href="conta/firebase-auth.js"><link rel="modulepreload" href="conta/firebase-firestore.js">
<title>SDB World</title>
<meta name="description" content="O servidor da galera: bate-papo, call, tela e câmera.">
<link rel="preconnect" href="https://0.peerjs.com" crossorigin>
<script defer crossorigin src="https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js"></script>
<style>
${css}</style>
</head>
<body>
`;fs.writeFileSync('/home/claude/srv/index.html',cab+corpo+`\n<script>setTimeout(()=>{ if(!window.__ok){ const e=document.getElementById('ctEsperaT'); e.textContent='O site não carregou direito. Confira a internet e atualize a página.'; document.getElementById('ctEspera').hidden=false; } },30000);</script>\n<script type="module" src="app.js?v=__APP__"></script>\n</body>\n</html>\n`);
console.log('css',antes,'→',css.length,'página',fs.statSync('/home/claude/srv/index.html').size);const usados=new Set([...js.matchAll(/\$\('([\w-]+)'\)/g)].map(m=>m[1]));console.log('faltam ids:',[...usados].filter(i=>!ids.has(i)).join(' '));process.exit()
