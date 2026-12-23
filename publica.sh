set -e
cd /home/claude/build/app && python3 monta.py && node --check --input-type=module < /home/claude/site/app.js
cd /home/claude/vex && git pull -q --ff-only origin main; cp ../site/index.html ../site/app.js ../site/visita.html casa/; mkdir -p casa/mundo; rsync -a --delete ../site/mundo/ casa/mundo/ 2>/dev/null || { rm -rf casa/mundo; cp -r ../site/mundo casa/; }; (rsync -a ../site/pessoas/ casa/pessoas/ 2>/dev/null || cp -r ../site/pessoas casa/); rm -rf casa/voz; cp -r ../site/voz casa/; cp ../site/sw.js casa/; rm -rf casa/conta; cp -r ../site/conta casa/; rm -rf casa/fonte; cp -r ../site/fonte casa/; cp ../site/app.webmanifest ../site/icone.svg ../site/icone-*.png casa/
cat > casa/CREDITOS.md <<'X'
# SDB World
- Pessoas, movimentos e cachorro: Microsoft Rocketbox Avatar Library, licença MIT (https://github.com/microsoft/Microsoft-Rocketbox).
- Árvores: ez-tree, de Daniel Greenheck, licença MIT (https://github.com/dgreenheck/ez-tree).
- Folhas das plantas de vaso: Diffuse Transmission Plant, Khronos glTF Sample Assets, CC BY 4.0, reduzida (https://github.com/KhronosGroup/glTF-Sample-Assets).
- Supressão de ruído forte: DeepFilterNet3 (Hendrik Schröter, MIT ou Apache 2.0) pelo @workadventure/noise-suppression, licença MIT (https://github.com/workadventure/noise-suppression).
- Supressão de ruído leve: RNNoise (Xiph, BSD) pelo @sapphi-red/web-noise-suppressor, licença MIT (https://github.com/sapphi-red/web-noise-suppressor).
- Contas e banco de dados: Firebase JS SDK 13.5.1, licença Apache 2.0 (https://github.com/firebase/firebase-js-sdk).
- Letra: Archivo, de Omnibus-Type, licença SIL Open Font License 1.1 (texto em fonte/LICENCA.txt).
- Texturas de madeira, tijolo, grama e água: exemplos do three.js, licença MIT (https://github.com/mrdoob/three.js).
X
git add casa && git commit -qm "$1" && git push origin main 2>&1 | tail -1

# cópia de segurança das peças, no branch "projeto" (não mexe no site)
cd /home/claude && [ -d vex-projeto ] || { git -C vex worktree add -q --detach ../vex-projeto && git -C vex-projeto checkout -q --orphan projeto && git -C vex-projeto rm -rqf . ; }
cd /home/claude/vex-projeto && cp -r /home/claude/build/. . ; printf '__pycache__/\n*.pyc\n' > .gitignore ; mkdir -p testes site && cp /tmp/t/*.mjs testes/ 2>/dev/null ; cp -r /home/claude/site/voz/nivel.js /home/claude/site/voz/semeco.js /home/claude/site/sw.js /home/claude/site/conta/nuvem.js /home/claude/site/app.webmanifest site/
git add -A && { git diff --cached --quiet || git commit -qm "$1"; } && git push -q origin projeto 2>&1 | tail -1
