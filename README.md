# SDB WORLD

A casa virtual 3D da SDB. Etapa atual: **3 de 12** (casa 3D, personagens e primeira pessoa).
A arquitetura completa está em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

## O que já funciona (etapa 3)

- **Casa de dois andares**: no térreo tem sala com TV de 85", sofás, estante, cozinha integrada com ilha de mármore, sala de jantar e escada. No andar de cima ficam o corredor e os **12 quartos**, cada um com cama, criados-mudos, guarda-roupa, escrivaninha, quadro e uma placa com o nome na porta.
- Terreno com grama, deck, árvores, céu de verdade e sol fazendo sombra.
- **12 personagens** (10 homens e 2 mulheres) com corpo 3D realista, animação de andar, correr, ficar parado e dançar (tecla G). Quem não está online fica no próprio quarto.
- **Primeira pessoa**: no PC, clique pra travar o mouse e ande com W A S D. No celular, o lado esquerdo da tela é o joystick e o lado direito serve pra olhar.
- Colisão com paredes e móveis, subir e descer a escada, guarda-corpo, portas que abrem sozinhas.
- Qualidade gráfica Baixa/Média/Alta (a Alta tem sombra de contato). Se o aparelho não aguentar, o jogo baixa a qualidade sozinho.
- Os modelos 3D são comprimidos: as pessoas somam cerca de 1,3 MB.

### Personagens provisórios

Os nomes e o visual dos 12 estão em `client/src/world/characters.js` e são provisórios até chegar o design de cada um.
Os corpos realistas vêm dos exemplos públicos do three.js (um avatar Ready Player Me e uma personagem e animações da Mixamo).
As duas mulheres usam o mesmo corpo por enquanto.

## O que já funcionava (etapa 2)

- Servidor Node.js com API, WebSocket e banco SQLite próprio.
- Login de teste por nick, com sessão em cookie seguro (o login do Discord entra na etapa 6).
- Ao entrar, cada pessoa ganha automaticamente o próprio quarto salvo no banco (a parte visual entra na etapa 7).
- Cena 3D com Three.js: cada pessoa conectada aparece com o nick em cima.
- Movimento sincronizado em tempo real entre todo mundo (W A S D ou setas, Shift corre).
- Lista de quem está na casa e chat.
- Reconexão automática se a internet cair.
- PWA: dá pra instalar pelo navegador no PC e no Android.

## Como rodar no seu PC (Windows)

Precisa do **Node.js 20 ou mais novo**: https://nodejs.org (versão LTS).

Abra o terminal na pasta `sdb-world` e rode:

```bash
# 1. Servidor
cd server
copy .env.example .env
npm install
npm run dev
```

Em outro terminal:

```bash
# 2. Cliente (modo desenvolvimento)
cd client
npm install
npm run dev
```

Abra **http://localhost:5173**, digite um nick e entre. Abra outra aba (ou outro
navegador) com outro nick: os dois aparecem na casa e se veem andando.

### Rodando como um site só (como vai ficar online)

```bash
cd client
npm run build
cd ../server
npm start
```

Abra **http://localhost:3000**. O servidor já entrega o app compilado.

### Testar no celular na mesma rede Wi-Fi

Com `npm run dev` no cliente, o Vite mostra um endereço tipo `http://192.168.x.x:5173`.
Abra esse endereço no celular. (O app só instala de verdade como PWA com https,
o que fica pronto na etapa 12.)

## Testes automáticos

```bash
cd server
npm test
```

Testa: servidor no ar, bloqueio sem login, criação de usuário e quarto,
dois jogadores se vendo, movimento, limite da casa e chat.

## Segurança

- O arquivo `.env` guarda os segredos e **nunca** vai pro GitHub nem pro navegador.
- O login de teste só funciona com `DEV_LOGIN=1` e fora de produção.
- O servidor valida tudo que chega: posição dentro da casa, limite de mensagens por segundo, tamanho do chat.

## Próximas etapas

- Design definitivo dos 12 personagens.
- Etapa 5: multiplayer completo (já funciona o básico: todo mundo se vê andando).
- Etapa 6: login pelo Discord.
- Etapa 8: voz por proximidade.
- TV da sala tocando YouTube junto pra todo mundo.

## Colocar no ar (Oracle Cloud grátis)

1. Crie a conta em https://www.oracle.com/cloud/free (Always Free).
2. Crie uma VM Ubuntu (formato Ampere A1, grátis) e anote o IP público.
3. Na rede da VM (Security List), libere as portas TCP 80 e 443.
4. Crie um endereço grátis em https://www.duckdns.org apontando pro IP da VM.
5. Mande esta pasta pra VM e rode: `sudo bash deploy/setup.sh seunome.duckdns.org`

O script instala tudo, liga o HTTPS (necessário pro microfone) e mostra o
**código de convite** pra galera entrar enquanto o login do Discord não fica pronto.

## Voz por proximidade

Clique em **Entrar na voz** e permita o microfone. Quem está perto ouve alto;
longe vai sumindo e a partir de 14 m não ouve. Em outro andar fica abafado.
Dá pra deixar o mic mudo e ajustar o volume de cada pessoa na lista.
