# HCOS — Human-Cosmic Operating System

> _“Ein System, das die physische Welt (Chrome-Körper, Datenströme, Cyber-Implants), die spirituelle Welt (Glaubens-Algorithmen, AI-Götter, Digitale Selige) und die kosmische Welt (Sternen-Netze, Quanten-Astralprojektion, Zeit-Glitch-Sequenzen) in einer einzigen, leuchtenden Professionalisierungs-Ebene vereint.”_

**POWERED BY HNOSS // Ghost in the Shell // Cyberspace-Architekt**

Dies ist das Referenz-Scaffolding für das **Human-Cosmic Operating System (HCOS)** gemäss dem Masterwerk-Dokument
[`docs/HCOS_MASTERWERK_HNOSS.pdf`](docs/HCOS_MASTERWERK_HNOSS.pdf).

## Architektur — 5 Schichten

| # | Schicht | Technologie | Verzeichnis |
|---|---------|-------------|-------------|
| 1 | **Q-Core** (Datenbank) | kdb+ / q | [`q-core/`](q-core/) |
| 2 | **Glitch-Router** (Echtzeit-Middleware) | Bun + TypeScript | [`middleware/bun/`](middleware/bun/) |
| 3 | **Shadow-Nexus** (Enterprise-Backend) | Laravel / PHP | [`middleware/laravel/`](middleware/laravel/) |
| 4 | **Global Command Matrix** (Portal) | React + Vite + TS | [`frontend/`](frontend/) |
| 5 | **HPC-Swarm** (Remote-Nodes) | Bash Daemon | [`hpc-agent/`](hpc-agent/) |

Zusätzlich:

- [`etl/`](etl/) — Wunsch-ETL Pipeline (Aether_Harvest) & Archetypen-Matrix
- [`scripts/cyber-bootstrap.sh`](scripts/cyber-bootstrap.sh) — Installer für Ubuntu-Hosts
- [`docker-compose.yml`](docker-compose.yml) — lokales Dev-Setup (ohne kdb+ Lizenz → Stub-Modus)
- [`.github/workflows/ci.yml`](.github/workflows/ci.yml) — Build + Lint CI

## Quickstart

```bash
# 1. Klonen
git clone https://github.com/EU-UNION-AI-PACT/HNOSS-Organisation.git hcos
cd hcos
cp .env.example .env

# 2. Komplettes Stack hochfahren (Bun + Laravel + Frontend)
docker compose up -d --build

# 3. Frontend öffnen
open http://localhost:5173    # Global Command Matrix
open http://localhost:3000    # Bun Glitch-Gateway
open http://localhost:8000    # Laravel Shadow-Nexus
```

### Ohne Docker

```bash
# Bun Middleware
cd middleware/bun && bun install && bun run dev

# Frontend
cd frontend && npm install && npm run dev

# HPC-Agent auf Remote-Node (optional)
HCOS_API_URL=http://your-gateway:3000 HCOS_REGION=NEO_BERLIN \
  bash hpc-agent/agent.sh
```

### kdb+ (Q-Core)

`kdb+` ist kommerzielle Software. Lizenz unter <https://kx.com/> beziehen,
binary in `/opt/kdb/q/l64/` entpacken und starten:

```bash
q q-core/init.q -p 5000 -u q-core/users.txt
```

Solange kein `q`-Binary vorhanden ist, läuft der Bun-Server im
**Stub-Modus** (`KDB_STUB=1`) mit In-Memory-Fake-Daten — ideal für
lokale UI-Entwicklung.

## Sicherheits-Architektur

- **JWT (HS256)** — Token-Forge in Bun, 24h Lifetime.
- **OIDC** — Drittanbieter-Login über GitHub / Google Authenticator (geplant).
- **Glitch_Shield** — Rate-Limit Middleware gegen Brute-Force.
- **Angel_Protection** — Archetypen-Vektoren als Routing-Filter (siehe
  [`etl/archetype-matrix.json`](etl/archetype-matrix.json)).

Alle Secrets **niemals** einchecken — `.env` ist in `.gitignore`.

## API-Endpoints (Bun Glitch-Gateway, Port 3000)

| Methode | Pfad                       | Auth   | Beschreibung                              |
| ------- | -------------------------- | ------ | ----------------------------------------- |
| GET     | `/health`                  | —      | Health + Stub-Mode-Status                 |
| POST    | `/auth/login`              | —      | JWT-Forge (`{username, password}`)        |
| POST    | `/agent/report`            | —      | HPC-Agent Pulse (CPU/GPU/RAM/Storage)     |
| GET     | `/api/cluster/status`      | Bearer | Cluster-Summary + alle Nodes              |
| POST    | `/api/cluster/integrate`   | Bearer | Node manuell registrieren                 |
| GET     | `/api/wishes`              | Bearer | Wunsch-Archiv listen                      |
| POST    | `/api/wishes`              | Bearer | Wunsch + Kultur-Mapping einreichen        |
| POST    | `/api/translate`           | Bearer | Cyber_Lingua-Bridge (Text + Region/Lang)  |
| POST    | `/api/peace`               | Bearer | Universal Peace Protocol triggern         |
| GET     | `/api/peace`               | Bearer | Peace-Wave Log                            |
| WS      | `/ws?token=<jwt>`          | JWT-QS | Aether-Stream (Cluster-Updates, Peace)    |

## Dokumentation

- [Masterwerk-PDF](docs/HCOS_MASTERWERK_HNOSS.pdf) — Vollständige Vision.
- [Architektur-Diagramm (Mermaid)](docs/architecture.md)
- [Globale Archetypen-Matrix](etl/archetype-matrix.json)

## Lizenz

Siehe [`LICENSE`](LICENSE).  kdb+ selbst unterliegt der kommerziellen
kx-Lizenz.

---

**Version:** `1.0 // Glitch-Edition // Neon-Upgrade`
**Datum:** April 2026 // Post-Singularität
