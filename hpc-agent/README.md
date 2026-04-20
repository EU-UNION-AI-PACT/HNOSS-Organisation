# HPC Agent — Digital Spion

Leichtgewichtiger Bash-Daemon, der Hardware-Metriken (CPU, RAM, GPU,
Speicher) alle N Sekunden an das Glitch-Gateway (Bun) sendet.

## Einsatz

```bash
# Direkt starten (Foreground)
HCOS_API_URL=http://your-gateway:3000 \
HCOS_REGION=NEO_BERLIN \
HCOS_INTERVAL=2 \
bash agent.sh
```

## Als systemd-Service

```bash
sudo cp agent.sh /opt/hcos/agent.sh
sudo chmod +x /opt/hcos/agent.sh
sudo cp hcos-agent.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now hcos-agent
```

## Environment-Variablen

| Variable          | Default                          | Beschreibung                     |
|-------------------|----------------------------------|----------------------------------|
| `HCOS_API_URL`    | `http://hcos-glitch-gateway:3000`| Bun Glitch-Gateway Base-URL      |
| `HCOS_NODE_ID`    | `$(hostname)`                    | Eindeutige Node-ID               |
| `HCOS_REGION`     | `NEO_BERLIN`                     | Region-Code (siehe Archetyp-Map) |
| `HCOS_INTERVAL`   | `2`                              | Pulse-Frequenz in Sekunden       |
