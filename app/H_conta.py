import re
def aplica(js,R):
    js=R(js,
 # perfil junto da entrada
 ("conn.send({t:'hi',nv:1,","conn.send({t:'hi',us:perfil?.usuario||'',ft:perfil?.foto||'',nv:1,"),
 ("p.eu=typeof d.eu==='string'?","chegouPerfil(p,d); p.eu=typeof d.eu==='string'?"),
 ("else if(d.t==='fora') mandouSair(d);","else if(d.t==='perfil'&&p.name){ p.name=String(d.nome||'Alguém').replace(/[\\u0000-\\u001f\\u007f]/g,'').trim().slice(0,20)||'Alguém'; chegouPerfil(p,d); refresh(); } else if(d.t==='fora') mandouSair(d);"),
 ("const f=`pessoas/p${l.n||1}.webp?v=${VER}`; if(q.f!==f)","const f=fotoDe(l)||`pessoas/p${l.n||1}.webp?v=${VER}`; if(q.f!==f)"),
 ("im.src=`pessoas/p${l.n||1}.webp?v=${VER}`;","im.src=fotoDe(l)||`pessoas/p${l.n||1}.webp?v=${VER}`;"),
 ("l.n,avisoDe(l)].join()","l.n,avisoDe(l),fotoDe(l).length].join()"),
 # chat com hora e salvo
 ("d.append(mk('b','',n),' '+t); line(d);","d.append(mk('b','',n),' '+t,mk('small','hr',horaDe(Date.now()))); line(d);"),
 ("send({t:'chat',text:t}); chat(myName,t);","send({t:'chat',text:t}); chat(myName,t); guardaChat(t);"),
 # casa
 ("send({t:'casa',d:[[k,...D.get(k)]]}); return true; };","send({t:'casa',d:[[k,...D.get(k)]]}); casa.nuvem?.(k); return true; };"),
 ("casa.grava(k); sujo=false;","casa.grava(k); casa.nuvem?.(k); sujo=false;"),
 ("return {D,abre,poe,recebe,","return {D,abre,poe,junta,recebe,"),
 ("function start(){ inCall=true; avisaAbas();","function start(){ inCall=true; chegueiEm=Date.now(); setTimeout(puxaNuvem,600); avisaAbas();"),
 # deitar a tela
 ("function checkDeitar(){","let girado=false; function checkDeitar(){"),
 ("touch&&inCall&&emPe.matches&&!ficaEmPe","touch&&inCall&&emPe.matches&&!girado&&!ficaEmPe"),
    )
    js=js.replace('innerWidth','vw()').replace('innerHeight','vh_()')
    js=R(js,("const touch = matchMedia(","/* tela girada pelo site (iPhone não deixa travar deitado): largura e altura trocam de lugar */\nconst estaGirado=()=>document.documentElement.classList.contains('girado'), vw=()=>estaGirado()?window['inner'+'Height']:window['inner'+'Width'], vh_=()=>estaGirado()?window['inner'+'Width']:window['inner'+'Height'], ex_=e=>estaGirado()?e.clientY:e.clientX, ey_=e=>estaGirado()?window['inner'+'Width']-e.clientX:e.clientY;\nconst touch = matchMedia("))
    i=js.index("view.addEventListener('pointerdown'"); k=js.index("$('stick').firstChild.style.transform",i); t=js[i:k].replace('e.clientX','ex_(e)').replace('e.clientY','ey_(e)'); js=js[:i]+t+js[k:]
    return js
CONTA='''<form id="ctForm" hidden><h1>SDB World</h1><p>A casa da galera. Até 12 pessoas, sem limite de tempo.</p>
  <div class="row"><button type="button" data-ct="entrar">Entrar</button><button type="button" data-ct="criar">Criar conta</button></div>
  <div id="ctNovo" hidden><label>Nome de exibição<input type="text" id="ctNomeN" maxlength="20" autocomplete="nickname"></label><label>Nome de usuário<input type="text" id="ctUserN" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false"></label></div>
  <label>E-mail<input type="email" id="ctMail" required autocomplete="username"></label>
  <label>Senha<input type="password" id="ctSenha" required minlength="6" autocomplete="current-password"></label>
  <button class="primary" id="ctVai">Entrar</button><p id="ctMsg" role="status"></p>
  <div class="row"><button type="button" id="ctEsq">Esqueci a senha</button><button type="button" id="ctSem">Continuar sem conta</button></div></form>
<div id="ctEspera" hidden><h1>SDB World</h1><p>Abrindo sua conta…</p><button type="button" id="ctEsperaSem">Continuar sem conta</button></div>
'''
PERFIL='''<div id="perfil" role="dialog" aria-label="Meu perfil" hidden><form id="pfForm"><div class="topo"><strong>Meu perfil</strong><button type="button" id="pfFecha">Fechar</button></div>
  <div class="pfLinha"><img id="pfFotoV" alt="Sua foto de perfil"><div class="field"><button type="button" id="pfEscolhe">Escolher foto</button><button type="button" id="pfTira" hidden>Remover foto</button></div><input type="file" id="pfArq" accept="image/*" hidden></div>
  <label>Nome de exibição<input type="text" id="pfNome" maxlength="20" autocomplete="nickname"></label>
  <label>Nome de usuário<input type="text" id="pfUser" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
  <button class="primary" id="pfSalva">Salvar</button><p id="pfMsg" role="status"></p></form></div>
'''
def medias(css):
    # copia as regras de celular deitado pra quando a tela é girada pelo site
    out=[]
    for m in re.finditer(r'@media\(max-height:480px\)(?: and \(min-width:600px\))?\{',css):
        i=m.end(); d=1; j=i
        while d: d+=(css[j]=='{')-(css[j]=='}'); j+=1
        for sel,corpo in re.findall(r'([^{}]+)\{([^{}]*)\}',css[i:j-1]): out.append(','.join('.girado '+s.strip() for s in sel.split(','))+'{'+corpo+'}')
    return ''.join(out)
def pagina(h,R,IC):
    h=R(h,
 ('<main id="home" class="ui"><form id="join">','<main id="home" class="ui">'+CONTA+'<form id="join" hidden>'),
 ('<label>Seu nome<input type="text" id="name"','<div id="ctDentro" hidden><img id="ctFoto" alt=""><div><b id="ctNome"></b><span id="ctUser"></span></div><button type="button" id="ctEdita">Editar perfil</button><button type="button" id="ctSai">Sair</button></div>\n  <button type="button" id="ctLogar">Entrar com minha conta</button>\n  <label id="ctNome0">Seu nome<input type="text" id="name"'),
 ('<div id="toast" class="ui"',PERFIL+'<div id="toast" class="ui"'),
 ('<div class="row"><button id="irQuarto">','<button id="meuPerfil" hidden>Meu perfil</button><div class="row"><button id="irQuarto">'),
 ('<button id="moreBtn"','<button id="deitaBt" data-i data-l="Deitar a tela">Deitar</button><button id="moreBtn"'),
    )
    css='''
:root{--W:100vw;--H:100dvh;--i-deita:'''+IC('<rect x="8.2" y="2.6" width="7.6" height="13" rx="1.6"/><path d="M4.5 13.5v3.2a3.6 3.6 0 003.6 3.6h11.4M17 17.6l2.7 2.7-2.7 2.7"/>')+'''}
.girado{--W:100dvh;--H:100dvw}.girado,.girado body{overflow:hidden}.girado body{position:absolute;left:0;top:0;width:100dvh;height:100dvw;transform-origin:0 0;transform:translateX(100dvw) rotate(90deg)}
#deitaBt{--ic:var(--i-deita);display:none}@media(pointer:coarse){#deitaBt{display:block}}
#home form[hidden],#ctEspera[hidden],#ctNovo[hidden],#ctDentro[hidden],#ctNome0[hidden],#ctLogar[hidden],#perfil[hidden],#pfTira[hidden]{display:none!important}
#ctForm input,#pfForm input{width:100%;background:#0006;color:inherit;border:1px solid var(--line);border-radius:12px;padding:11px 13px;font:inherit;font-weight:400;font-size:16px;user-select:text;-webkit-user-select:text}#ctForm label{display:grid;gap:6px}#ctNovo{display:grid;gap:12px}#ctForm [data-ct].on{background:#ffffff26;box-shadow:inset 0 -3px 0 var(--accent)}#ctForm [data-ct]:not(.on){background:#ffffff0d;color:#cfc7c0}#ctMsg,#pfMsg{margin:0;min-height:1.3em}#ctMsg.err{color:#ff8f7d}#ctEspera{display:grid;gap:14px;align-content:center;max-width:340px}
#ctDentro{display:grid;grid-template-columns:52px 1fr auto auto;gap:10px;align-items:center}#ctDentro img{width:52px;height:52px;border-radius:50%;object-fit:cover;object-position:50% 20%;background:#333}#ctDentro b,#ctDentro span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ctDentro span{opacity:.7;font-size:13.5px}#ctDentro>div{min-width:0}#ctDentro button{padding:8px 10px;font-size:13px}
#perfil{position:fixed;inset:0;z-index:55;background:#0009;display:grid;place-items:center;padding:14px;overflow:auto}#pfForm{background:#1b1719;border:1px solid #ffffff1c;border-radius:20px;padding:18px;width:min(380px,100%);display:grid;gap:12px;pointer-events:auto}#pfForm label{display:grid;gap:6px;font-weight:600}.pfLinha{display:flex;gap:16px;align-items:center}#pfFotoV{width:92px;height:92px;border-radius:50%;object-fit:cover;object-position:50% 20%;background:#333}.pfLinha .field{display:grid;gap:8px}
#log small.hr{opacity:.5;font-size:11px;margin-left:7px;white-space:nowrap}
'''
    i=h.rindex('</style>'); corpo=h[:i]
    corpo=re.sub(r'100vw','var(--W)',corpo); corpo=re.sub(r'100dvh','var(--H)',corpo)
    return corpo+css+medias(corpo)+'\n'+h[i:]
