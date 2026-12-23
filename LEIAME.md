# SDB World: projeto
Cópia de segurança do código que monta o site (https://verdessemoverdex-create.github.io/vex/casa/).
O site pronto fica no branch `main`, pasta `casa/`. Este branch guarda as peças:

- `app/`: código do site. `python3 app/monta.py` junta tudo em `app.js` e `index.html`.
- `publica.sh`: monta e coloca no ar.
- `firestore.rules`: regras do banco de dados (Firebase, projeto `sdb-world`).
- `assa.py`, `arv.py`, `tex.py`, `pack.mjs` e outros: geram a casa 3D, as árvores e as texturas.
- `testes/`: testes automáticos.
