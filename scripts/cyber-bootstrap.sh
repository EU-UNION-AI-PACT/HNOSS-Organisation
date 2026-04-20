#!/bin/bash
# ============================================================
# HCOS INSTALLATION SCRIPT // CYBERPUNK EDITION
# Ubuntu 22.04 LTS Host — installiert Bun, Node, NFS, systemd-Units
# und legt /opt/hcos Verzeichnisstruktur an.
#
# kdb+ Binary ist KOMMERZIELL: Lizenz unter https://kx.com/ beziehen
# und manuell nach /opt/kdb/q/l64/ entpacken.
# ============================================================
set -euo pipefail

echo "[HCOS] Starte Installation // Initiating Cyber-Bootstrap..."

# 1. System-Updates // OS_PATCHES
sudo apt-get update
sudo apt-get upgrade -y

# 2. Grundpakete // BASE_TOOLING
sudo apt-get install -y \
    curl git unzip build-essential \
    ca-certificates software-properties-common \
    nfs-common

# 3. Node.js 20 LTS // LEGACY_RUNTIME
if ! command -v node >/dev/null 2>&1; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi

# 4. Bun // GLITCH_ROUTER
if ! command -v bun >/dev/null 2>&1; then
    curl -fsSL https://bun.sh/install | bash
    # shellcheck disable=SC1090
    source "${HOME}/.bashrc" || true
fi

# 5. HCOS-Verzeichnisstruktur // MATRIX_STRUCTURE_INIT
sudo mkdir -p /opt/hcos/{backend,frontend,agents,schema,logs,mounts}
sudo chown -R "$USER":"$USER" /opt/hcos

# 6. Repo-Inhalt nach /opt/hcos kopieren
REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cp -r "${REPO_DIR}/q-core"/*           /opt/hcos/schema/  2>/dev/null || true
cp -r "${REPO_DIR}/middleware/bun"/*   /opt/hcos/backend/ 2>/dev/null || true
cp     "${REPO_DIR}/hpc-agent/agent.sh" /opt/hcos/agent.sh
chmod +x /opt/hcos/agent.sh

# 7. Systemd-Units // DAEMON_ACTIVATION
sudo cp "${REPO_DIR}/q-core/systemd/hcos-kdb.service"      /etc/systemd/system/
sudo cp "${REPO_DIR}/hpc-agent/hcos-agent.service"         /etc/systemd/system/

sudo tee /etc/systemd/system/hcos-bun.service > /dev/null <<'EOF'
[Unit]
Description=HCOS Bun Middleware // Glitch-Gateway
After=network.target hcos-kdb.service

[Service]
User=ubuntu
WorkingDirectory=/opt/hcos/backend
ExecStart=/home/ubuntu/.bun/bin/bun run src/server.ts
Restart=always
RestartSec=5
Environment=KDB_HOST=localhost
Environment=KDB_PORT=5000
Environment=JWT_SECRET=CHANGE_ME_IN_PRODUCTION
Environment=KDB_STUB=0

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable hcos-bun hcos-agent || true

echo "[HCOS] Installation abgeschlossen // Cyber-Bootstrap Complete!"
echo "[HCOS] Nächste Schritte:"
echo "  1. kdb+ Binary nach /opt/kdb/q/l64/ entpacken"
echo "  2. sudo systemctl enable --now hcos-kdb"
echo "  3. sudo systemctl start hcos-bun"
echo "  4. Frontend separat bauen: cd frontend && npm install && npm run build"
