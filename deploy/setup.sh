#!/usr/bin/env bash
# ============================================================
#  Instala o SDB WORLD numa VM Ubuntu (ex.: Oracle Cloud Always Free).
#  Uso, dentro da pasta sdb-world na VM:
#     sudo bash deploy/setup.sh seunome.duckdns.org
#  O que faz: instala Node 22 e Caddy, compila o app, cria o serviço
#  que liga sozinho e coloca HTTPS automático (o microfone exige HTTPS).
# ============================================================
set -euo pipefail

DOMAIN="${1:-}"
if [ -z "$DOMAIN" ]; then
  echo "Informe o endereço. Ex.: sudo bash deploy/setup.sh sdbworld.duckdns.org"
  exit 1
fi
APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
RUN_USER="${SUDO_USER:-ubuntu}"

echo "==> Pacotes do sistema"
apt-get update -y
apt-get install -y curl ca-certificates gnupg build-essential python3 debian-keyring debian-archive-keyring apt-transport-https

echo "==> Node.js 22"
if ! command -v node >/dev/null || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi

echo "==> Caddy (HTTPS automático)"
if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -y
  apt-get install -y caddy
fi

echo "==> Compilando o app"
sudo -u "$RUN_USER" bash -c "cd '$APP_DIR/client' && npm ci && npm run build"
sudo -u "$RUN_USER" bash -c "cd '$APP_DIR/server' && npm ci --omit=dev"

ENV_FILE="$APP_DIR/server/.env"
if [ ! -f "$ENV_FILE" ]; then
  cp "$APP_DIR/server/.env.example" "$ENV_FILE"
  sed -i "s|^PUBLIC_URL=.*|PUBLIC_URL=https://$DOMAIN|" "$ENV_FILE"
  sed -i "s|^DEV_LOGIN=.*|DEV_LOGIN=0|" "$ENV_FILE"
  sed -i "s|^ACCESS_CODE=.*|ACCESS_CODE=sdb-$(head -c 6 /dev/urandom | od -An -tx1 | tr -d ' \\n')|" "$ENV_FILE"
  chown "$RUN_USER" "$ENV_FILE"
  chmod 600 "$ENV_FILE"
fi

echo "==> Serviço que liga sozinho"
cat > /etc/systemd/system/sdb-world.service <<EOF
[Unit]
Description=SDB WORLD
After=network.target

[Service]
User=$RUN_USER
WorkingDirectory=$APP_DIR/server
Environment=NODE_ENV=production
Environment=PORT=3000
ExecStart=$(command -v node) src/index.js
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable --now sdb-world
systemctl restart sdb-world

echo "==> HTTPS em $DOMAIN"
cat > /etc/caddy/Caddyfile <<EOF
$DOMAIN {
  encode gzip
  reverse_proxy 127.0.0.1:3000
}
EOF
systemctl restart caddy

echo "==> Firewall da VM (portas 80 e 443)"
if command -v iptables >/dev/null; then
  iptables -C INPUT -p tcp --dport 80 -j ACCEPT 2>/dev/null || iptables -I INPUT 6 -p tcp --dport 80 -j ACCEPT
  iptables -C INPUT -p tcp --dport 443 -j ACCEPT 2>/dev/null || iptables -I INPUT 6 -p tcp --dport 443 -j ACCEPT
  command -v netfilter-persistent >/dev/null && netfilter-persistent save || true
fi

echo
echo "Pronto! Abra https://$DOMAIN"
echo "Código de convite (passe só pra galera da SDB): $(grep ^ACCESS_CODE= "$ENV_FILE" | cut -d= -f2)"
echo "Ver o que está acontecendo: sudo journalctl -u sdb-world -f"
echo "Atualizar depois: git pull (ou envie os arquivos de novo) e rode este script outra vez."
