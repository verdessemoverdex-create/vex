# visual novo da interface: vidro, ícones, tudo menor
import urllib.parse as U
p='/home/claude/vex/casa/index.html'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:100],s.count(a)); s=s.replace(a,b)
I={'mic':'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
'mudo':'<path d="M9 9v2a3 3 0 0 0 4.6 2.5M15 11V6a3 3 0 0 0-5.7-1.3M5.5 11.5a6.5 6.5 0 0 0 10.4 5.2M18.5 11.5c0 .9-.2 1.8-.5 2.6M12 18v3M4 4l16 16"/>',
'cam':'<rect x="3" y="6.5" width="12.5" height="11" rx="2.5"/><path d="M15.5 10.8 21 7.8v8.4l-5.5-3"/>','tv':'<rect x="3" y="4.5" width="18" height="12.5" rx="2.2"/><path d="M8.5 20.5h7M12 17v3.5"/>',
'gesto':'<circle cx="12" cy="12" r="8.7"/><path d="M8.4 13.8a4.2 4.2 0 0 0 7.2 0M9 9.6h.01M15 9.6h.01"/>','chat':'<path d="M20.5 12a7.8 7.8 0 0 1-8.3 7.8c-1.2 0-2.4-.3-3.4-.7L4 20.3l1.3-4A7.8 7.8 0 1 1 20.5 12Z"/>',
'mais':'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>','sair':'<path d="M14.5 4.5H18a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5h-3.5M10 8l-4 4 4 4M6 12h9.5"/>',
'gente':'<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19a6 6 0 0 1 12 0M16 5.6a3.2 3.2 0 0 1 0 5.8M17.5 14a6 6 0 0 1 3.5 5"/>','link':'<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>','cheia':'<path d="M4 9V5.500A1.500 1.500 0 0 1 5.500 4H9M15 4h3.500A1.500 1.500 0 0 1 20 5.500V9M20 15v3.500a1.500 1.500 0 0 1-1.500 1.500H15M9 20H5.500A1.500 1.500 0 0 1 4 18.500V15"/>'}
ic=lambda k:'url("data:image/svg+xml,'+U.quote('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+I[k]+'</svg>')+'")'
css=':root{'+''.join(f'--i-{k}:{ic(k)};' for k in I)+'}'+"""
:root{--panel:#17130fcc;--raise:#ffffff14;--line:#ffffff26}
#home{--panel:#17130fe6}
#bar,#top,.pop,#chat,#hint,#midia{border:1px solid #ffffff1c;box-shadow:0 10px 34px #0007,inset 0 1px 0 #ffffff14;backdrop-filter:blur(16px) saturate(1.35);-webkit-backdrop-filter:blur(16px) saturate(1.35)}
button{border-radius:12px;transition:background .15s,transform .12s,filter .15s}button:active{transform:scale(.95)}
#bar{gap:3px;padding:5px;border-radius:19px;background:#17130f99;bottom:max(10px,env(safe-area-inset-bottom))}
#bar button{position:relative;width:42px;height:42px;padding:0;border-radius:14px;background:none;font-size:0;color:#f6efe6}#bar button:hover{background:#ffffff1f;filter:none}
[data-i]::before{content:'';width:21px;height:21px;display:inline-block;background:currentColor;-webkit-mask:var(--ic) center/contain no-repeat;mask:var(--ic) center/contain no-repeat;vertical-align:middle}
#mic{--ic:var(--i-mic)}#mic.off{--ic:var(--i-mudo)}#cam{--ic:var(--i-cam)}#tvBtn{--ic:var(--i-tv)}#gestBtn{--ic:var(--i-gesto)}#chatBtn{--ic:var(--i-chat)}#moreBtn{--ic:var(--i-mais)}#leave{--ic:var(--i-sair)}#copy{--ic:var(--i-link)}#fullTv{--ic:var(--i-cheia)}
#bar button.on{background:linear-gradient(180deg,#ffc273,#ffa53d);color:#2a1700;box-shadow:0 2px 10px #ffa53d55}#bar button.off{background:#f0705c;color:#2b0701}#bar #leave{color:#ff8b78;background:none}#bar #leave:hover{background:#f0705c;color:#2b0701}
#bar button::after{content:attr(data-l);position:absolute;left:50%;bottom:calc(100% + 11px);transform:translate(-50%,4px);background:#17130fe6;color:#f6efe6;border-radius:9px;padding:4px 10px;font-size:13px;font-weight:600;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .14s,transform .14s}@media(hover:hover){#bar button:hover::after{opacity:1;transform:translate(-50%,0)}}#bar button:focus-visible::after{opacity:1;transform:translate(-50%,0)}
#top{gap:4px;padding:4px 5px 4px 12px;border-radius:15px;background:#17130f99;font-size:14px}#top strong{display:flex;align-items:center;gap:7px}#top strong::before{content:'';width:17px;height:17px;background:var(--accent);-webkit-mask:var(--i-gente) center/contain no-repeat;mask:var(--i-gente) center/contain no-repeat}#top button{height:32px;padding:0 10px;font-size:13px;border-radius:11px;background:none;display:flex;align-items:center;gap:6px}#top button:hover{background:#ffffff1f;filter:none}#top [data-i]::before{width:16px;height:16px}#top #fullTv{background:linear-gradient(180deg,#ffc273,#ffa53d)}
#hint{top:auto;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 62px);padding:6px 13px;font-size:13.5px;border-radius:12px;background:#17130f99}#hint:hover{background:#17130fe0}
.pop{bottom:calc(max(10px,env(safe-area-inset-bottom)) + 62px);border-radius:20px;padding:14px;gap:11px;width:min(400px,calc(100vw - 20px));font-size:14.5px}.pop button{padding:9px 13px}.pop button:not(.primary):hover{background:#ffffff26;filter:none}.pop input[type=text],#chat input[type=text]{background:#0006}.primary{background:linear-gradient(180deg,#ffc273,#ffa53d)}
#chat{border-radius:20px}#chat form{padding:9px}#chat input[type=text]{padding:9px 12px;border-radius:12px;font-size:15px}#anexo{width:40px;height:40px;border-radius:12px}#toast{bottom:auto;top:62px;border-radius:14px;padding:9px 15px;font-size:14.5px;font-weight:600;box-shadow:0 10px 30px #0008}
#myCam{border:0;box-shadow:0 0 0 2px #ffffff30,0 12px 34px #0009;border-radius:18px;bottom:14px}
@media(pointer:coarse){#bar button{width:44px;height:44px}}@media(max-height:480px){#bar{padding:4px}#bar button{width:40px;height:40px;padding:0;font-size:0}#hint,.pop{bottom:56px}#hint{top:auto}#myCam{bottom:auto;top:12px}}@media(max-width:700px){#bar button{padding:0;font-size:0}}
"""
r("</style>",css+"</style>")
for i,l in [('mic','Microfone'),('cam','Câmera'),('tvBtn','TV'),('gestBtn','Gestos'),('chatBtn','Chat'),('moreBtn','Mais'),('leave','Sair')]: r(f'<button id="{i}">',f'<button id="{i}" data-i data-l="{l}">')
r('<button id="copy">','<button id="copy" data-i>'); r('<button id="fullTv" class="primary" hidden>','<button id="fullTv" class="primary" data-i hidden>')
r("$('mic').textContent=micOn?'Microfone':'Mudo';","$('mic').textContent=micOn?'Microfone':'Mudo'; $('mic').dataset.l=micOn?'Microfone ligado':'Microfone mudo';")
open(p,'w').write(s)
a=s.index('<script type="module">');b=s.rindex('</script>')
open('/tmp/w/old.mjs','w').write(s[a+len('<script type="module">'):b]);open('/tmp/w/old_head.html','w').write(s[:a])
