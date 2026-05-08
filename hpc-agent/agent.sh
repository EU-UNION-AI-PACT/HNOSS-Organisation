#!/bin/bash
# ============================================================
# HCOS HPC-AGENT — agent.sh // CYBERPUNK EDITION
# Läuft auf Remote-Knoten und sendet Hardware-Daten // UPLINK_PROTOCOL
# ============================================================

set -u

CENTRAL_API="${HCOS_API_URL:-http://hcos-glitch-gateway:3000}"
NODE_ID="${HCOS_NODE_ID:-$(hostname)}"
REGION="${HCOS_REGION:-NEO_BERLIN}"
INTERVAL="${HCOS_INTERVAL:-2}"

echo "[HCOS-Agent] Gestartet auf $NODE_ID (Region: $REGION) // Initiating Uplink..."

while true; do
    # --- CPU-Daten // CORE_PULSE ---
    CPU_CORES=$(nproc)
    LOAD_1M=$(awk '{print $1}' /proc/loadavg)
    CPU_LOAD=$(awk -v l="$LOAD_1M" -v c="$CPU_CORES" 'BEGIN { printf "%.4f", l / c }')

    # --- RAM-Daten // MEMORY_FLOW ---
    RAM_TOTAL=$(free -m | awk '/^Mem:/{print $2}')
    RAM_AVAIL=$(free -m | awk '/^Mem:/{print $7}')

    # --- Speicher-Daten // DATA_VAULT_STATUS ---
    if [ -d /data ]; then
        STORAGE_GB=$(df -BG /data | awk 'NR==2{gsub("G",""); print $4}')
    else
        STORAGE_GB=0
    fi

    # --- GPU-Daten (nvidia-smi, falls vorhanden) // GRAPHICS_FLUX ---
    if command -v nvidia-smi >/dev/null 2>&1; then
        GPU_MODEL=$(nvidia-smi --query-gpu=name --format=csv,noheader | head -1 | tr ' ' '_')
        GPU_MEM_MB=$(nvidia-smi --query-gpu=memory.total --format=csv,noheader,nounits | head -1)
        GPU_LOAD_RAW=$(nvidia-smi --query-gpu=utilization.gpu --format=csv,noheader,nounits | head -1)
        GPU_LOAD=$(awk -v v="$GPU_LOAD_RAW" 'BEGIN { printf "%.4f", v/100 }')
    else
        GPU_MODEL="none"
        GPU_MEM_MB=0
        GPU_LOAD=0.0
    fi

    # --- IP-Adresse // NODE_IDENTITY ---
    IP=$(hostname -I 2>/dev/null | awk '{print $1}')
    IP="${IP:-0.0.0.0}"

    # --- Daten an HCOS-API senden // DATA_BURST ---
    PAYLOAD=$(cat <<EOF
{
  "nodeId": "${NODE_ID}",
  "ip": "${IP}",
  "region": "${REGION}",
  "cpuCores": ${CPU_CORES},
  "cpuLoad": ${CPU_LOAD},
  "ramTotalMb": ${RAM_TOTAL},
  "ramAvailMb": ${RAM_AVAIL},
  "storageGb": ${STORAGE_GB},
  "gpuModel": "${GPU_MODEL}",
  "gpuMemMb": ${GPU_MEM_MB},
  "gpuLoad": ${GPU_LOAD}
}
EOF
)

    curl -sS -X POST "${CENTRAL_API}/agent/report" \
        -H "Content-Type: application/json" \
        --data-binary "${PAYLOAD}" \
        -o /dev/null \
        || echo "[HCOS-Agent] WARN: Uplink-Fehler zu ${CENTRAL_API}"

    sleep "$INTERVAL"
done
