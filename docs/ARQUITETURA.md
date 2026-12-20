# SDB WORLD — Arquitetura

Casa virtual 3D multiplayer, exclusiva para os membros do servidor SDB no Discord.
Roda no navegador (PC e Android) como PWA instalável. Tudo com código próprio:
nada de LiveKit, Supabase, Firebase ou similares.

## 1. Visão geral

```
 Navegador / PWA (PC, Android)                     Servidor SDB (Node.js)
┌──────────────────────────────┐                ┌────────────────────────────────────┐
│ React (interface)            │   HTTPS        │ Express                             │
│ Three.js (casa 3D, avatares) │ ─────────────▶ │  /api/auth/*  login Discord OAuth2  │
│ Controles teclado / toque    │                │  /api/me, /api/rooms/*  (REST)      │
│                              │   WebSocket    │  arquivos do cliente (build)        │
│ Cliente de sync  ────────────┼──────────────▶ │ ws /ws                              │
│                              │   (wss)        │  presença, movimento, quartos,      │
│                              │                │  sinalização WebRTC                 │
│ WebRTC (voz, câmera, tela) ◀─┼── P2P ───────▶ │ SQLite (better-sqlite3)             │
│                              │                │  usuários, avatares, quartos, itens │
└──────────────────────────────┘                └────────────────────────────────────┘
                 ▲                                            ▲
                 │ quando P2P falha (NAT/4G)                  │
                 └────────── coturn (TURN próprio) ───────────┘
```

## 2. Pastas

```
sdb-world/
  server/            Node.js (ESM)
    src/index.js     HTTP + WebSocket + arquivos estáticos
    src/db.js        SQLite + migrações
    src/protocol.js  tipos de mensagem do WebSocket
    src/config.js    variáveis de ambiente (.env)
    data/            arquivo do banco (fora do git)
  client/            Vite + React + Three.js
    src/net/         conexão WebSocket
    src/world/       cena 3D (casa, avatares, câmera)
    src/ui/          interface React
    public/          manifest PWA, service worker, ícones
  docs/
```

## 3. Decisões principais

| Área | Escolha | Por quê |
|---|---|---|
| 3D | Three.js puro | Leve, controle total de desempenho, ótimo no celular |
| Interface | React | Menus, listas e painéis por cima da cena 3D |
| Servidor | Node.js + Express + `ws` | Uma linguagem só, WebSocket nativo e simples |
| Banco | SQLite (`better-sqlite3`) | Arquivo único, grátis, rápido; dá pra migrar pra Postgres depois |
| Tempo real | WebSocket com mensagens JSON | Presença e movimento a ~10 atualizações/s por jogador |
| Voz/câmera/tela | WebRTC direto | Áudio espacial no próprio navegador (PannerNode) |
| Sinalização WebRTC | No mesmo WebSocket | Sem servidor extra |
| Relay de mídia | coturn (TURN) próprio | Necessário quando duas pessoas não conseguem se ligar direto |
| Login | Discord OAuth2 no servidor | Token e segredo nunca vão pro navegador |
| Instalação | PWA | Instala grátis no PC e no Android, sem loja |

## 4. Protocolo do WebSocket

Toda mensagem é `{ "t": "<tipo>", ...dados }`.

Cliente → servidor
- `hello { token }`: entra com a sessão
- `move { x, y, z, ry, anim }`: posição, rotação e animação (até 15/s)
- `chat { text }`
- `room:enter { roomId }` / `room:leave`
- `rtc:signal { to, data }`: oferta, resposta e candidatos WebRTC

Servidor → cliente
- `welcome { you, players }`: seu id e quem já está na casa
- `join { player }` / `leave { id }`
- `state { players: [[id, x, y, z, ry, anim], ...] }`: lote de movimento a 10/s
- `chat { id, text, at }`
- `rtc:signal { from, data }`
- `error { code, message }`

O servidor valida cada mensagem: limita a frequência, confere os limites da casa e
nunca confia em id enviado pelo cliente.

## 5. Banco de dados

- `users`: id do Discord, nome, foto, criado em, último acesso
- `avatars`: id do usuário, aparência em JSON (pele, cabelo, roupas, acessórios)
- `rooms`: um por membro, dono, nome, cores, privado ou aberto
- `room_items`: móveis do quarto (tipo, posição, rotação, cor)
- `room_guests`: quem foi convidado pra cada quarto
- `sessions`: token de sessão (hash), usuário, validade

O quarto é criado automaticamente no primeiro login de cada membro e continua
existindo mesmo com o dono offline.

## 6. Voz por proximidade

- Cada par de jogadores perto um do outro abre uma conexão WebRTC só de áudio,
  em malha (mesh): bom até umas 8 a 10 pessoas na mesma área.
- O volume vem da distância entre os avatares, usando o `PannerNode` do navegador
  (som 3D). Passou do limite (uns 12 m), a conexão é pausada e a voz some.
- Mudo, volume por pessoa e indicador de quem está falando ficam no cliente.
- Para mais gente junta, a evolução é um SFU próprio com `mediasoup` (Node, grátis).

## 7. Login pelo Discord

1. O botão "Entrar com Discord" leva pra `/api/auth/login`.
2. O Discord devolve um código pra `/api/auth/callback`.
3. O servidor troca o código por um token (com o segredo, só no servidor), pega o
   usuário e confere se ele está no servidor SDB (escopo `guilds.members.read`).
4. Se não for membro, o acesso é bloqueado. Se for, cria a sessão e grava um cookie
   `httpOnly`.

Precisa de um aplicativo no Discord Developer Portal (grátis): Client ID, Client
Secret e o ID do servidor SDB, todos no `.env` do servidor.

## 8. Hospedagem grátis

| Opção | Custo | Observação |
|---|---|---|
| PC do Verdex + Cloudflare Tunnel | Grátis | Endereço https fixo, mas só funciona com o PC ligado |
| VM Always Free da Oracle Cloud | Grátis | Fica ligada 24 h, roda o servidor e o coturn |
| Render (plano grátis) | Grátis | Dorme sem uso e apaga o SQLite ao reiniciar: não serve sozinho |

Recomendado: começar no PC com Cloudflare Tunnel e migrar pra VM da Oracle quando
a galera começar a usar todo dia.

## 9. Desempenho

- Qualidade gráfica em três níveis (baixa, média, alta): sombras, resolução, distância.
- Modelos em glTF comprimidos (meshopt + texturas WebP), carregados por partes.
- No celular: joystick virtual, resolução menor e menos luzes dinâmicas.
- Atualizações de rede em lote e só dos jogadores próximos.

## 10. Etapas

1. Arquitetura (este documento)
2. Estrutura inicial: servidor, banco, WebSocket, cliente 3D e PWA
3. Casa 3D
4. Personagem e movimentação
5. Multiplayer
6. Login pelo Discord
7. Quartos individuais
8. Voz por proximidade
9. Câmera e compartilhamento de tela
10. Otimização PC e celular
11. Testes e correções
12. Instalação e publicação
