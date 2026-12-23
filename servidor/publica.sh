set -e
cd /home/claude/srv && python3 monta.py && node --check --input-type=module < /home/claude/site/app.js && node --check --input-type=module < /home/claude/site/casa3d.js
cd /home/claude/vex && git pull -q --ff-only origin main; S=/home/claude/site
cp $S/index.html $S/app.js $S/casa3d.html $S/casa3d.js $S/sw.js $S/app.webmanifest $S/icone.svg $S/icone-*.png casa/; for d in conta fonte voz filtro mundo pessoas; do [ -d $S/$d ] && mkdir -p casa/$d && cp -r $S/$d/. casa/$d/; done
cp /home/claude/srv/CREDITOS.md casa/
git add casa && git commit -qm "$1" && git push origin main 2>&1 | tail -1
cd /home/claude/vex-projeto && mkdir -p servidor testes && cp /home/claude/srv/*.py /home/claude/srv/*.js /home/claude/srv/*.mjs /home/claude/srv/*.sh /home/claude/srv/index.html /home/claude/srv/CREDITOS.md servidor/ && cp -r /home/claude/srv/velho servidor/ && cp /tmp/t/*.mjs testes/ && cp $S/sw.js $S/conta/nuvem.js site/ && cp /home/claude/build/firestore.rules . && git add -A && { git diff --cached --quiet || git commit -qm "$1"; } && git push -q origin projeto 2>&1 | tail -1
cd /home/claude/vex; H=$(git rev-parse --short=7 HEAD); for i in $(seq 25); do R=$(gh api "repos/verdessemoverdex-create/vex/actions/runs?per_page=1" --jq '.workflow_runs[0]|[.head_sha[0:7],.status,.conclusion]|join(" ")'); [ "$R" = "$H completed success" ] && break; sleep 6; done; echo "$H / $R"
