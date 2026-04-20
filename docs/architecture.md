# HCOS Architektur // 5 Schichten

```mermaid
flowchart TB
  subgraph L5["Layer 5 — HPC Swarm"]
    A1[Remote Node A<br/>agent.sh]
    A2[Remote Node B<br/>agent.sh]
    A3[Remote Node N<br/>agent.sh]
  end

  subgraph L4["Layer 4 — Portal"]
    F[React + Vite<br/>Global Command Matrix]
  end

  subgraph L3["Layer 3 — Middleware"]
    B[Bun<br/>Glitch-Gateway<br/>JWT + WebSocket]
    P[Laravel<br/>Shadow-Nexus<br/>Admin/Quotas]
  end

  subgraph L2["Layer 2 — ETL"]
    E[ETL Pipeline<br/>Aether_Harvest]
  end

  subgraph L1["Layer 1 — Q-Core"]
    K[(kdb+<br/>hpc_cluster<br/>resource_waves<br/>wish_archive)]
  end

  A1 -->|POST /agent/report| B
  A2 -->|POST /agent/report| B
  A3 -->|POST /agent/report| B

  F <-->|REST + WS| B
  F -->|REST| P

  P -->|HTTP JSON| B
  B <-->|IPC/HTTP| K
  E -->|Extract| B
  E -->|Transform + Load CSV| P

  classDef neon fill:#06070d,stroke:#ff2bd6,stroke-width:2px,color:#ff2bd6
  class A1,A2,A3,F,B,P,E,K neon
```

## Daten-Flow // Aether-Puls

1. **HPC-Agent** (`hpc-agent/agent.sh`) pollt Hardware alle 2 s →
   `POST /agent/report` an Bun.
2. **Bun Glitch-Gateway** schreibt nach **kdb+** (oder Stub) und
   broadcastet via WebSocket `cluster_update` + `nodes_update` an alle
   verbundenen Portal-Clients.
3. **React Portal** rendert StatCards + 3D-WorldMap + NodeTable in
   Echtzeit. Operator kann Nodes injizieren, Wünsche manifestieren und
   Peace Control aktivieren.
4. **Laravel Shadow-Nexus** verwaltet User-Quotas und Admin-Aktionen,
   ruft Bun/kdb+ per HTTP auf.
5. **ETL-Pipeline** zieht stündlich Wünsche ab, reichert sie mit
   Archetypen-Vektoren an und pusht CSV an Partner-Organisationen.

## Ports

| Service          | Port | Protocol        |
|------------------|------|-----------------|
| Q-Core (kdb+)    | 5000 | IPC + HTTP JSON |
| Bun Gateway      | 3000 | HTTP + WS       |
| Laravel Nexus    | 8000 | HTTP            |
| Frontend (dev)   | 5173 | HTTP            |

## Sicherheit // Glitch_Shield

- **JWT (HS256)** — Tokens für REST + WS (`/ws?token=…`).
- **Rate Limiting** — 120 req/min/IP (siehe `rateLimit.ts`).
- **CORS** — permissiv in Dev; produktiv per Reverse-Proxy (nginx/Traefik) absichern.
- **Secrets** — niemals einchecken. `.env` ist in `.gitignore`.
