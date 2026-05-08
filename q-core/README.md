# Q-Core — kdb+ Layer // Quantum-Core

Spaltenbasierte In-Memory DB für den globalen Ressourcen-Puls.

## Start

```bash
# Dev (ohne Auth)
q init.q -p 5000

# Prod (mit users.txt)
cp users.example.txt users.txt   # Passwörter mit kdb+ hashen!
q init.q -p 5000 -u users.txt
```

## Tabellen

| Tabelle           | Zweck                                 |
|-------------------|---------------------------------------|
| `hpc_cluster`     | Node-Registry (CPU/GPU/RAM/Storage)   |
| `resource_waves`  | Zeitreihen-Puls pro Node              |
| `storage_logs`    | Datenfluss pro User                   |
| `user_quotas`     | Speicher-Limits                       |
| `login_attempts`  | Glitch_Shield Audit-Log               |
| `wish_archive`    | Humanitäre Aether-Manifeste           |

## Beispiel-Queries

```q
/ Cluster-Zusammenfassung
.hcos.clusterSummary[]

/ Letzte 10 Minuten gescheiterte Logins
.hcos.recentFailedLogins[]

/ User mit überschrittenem Quota
select from user_quotas where current_usage_bytes > max_storage_bytes
```

## Lizenz

kdb+ ist kommerzielle Software (Kx Systems). Eine Lizenz (auch die
**Personal Edition** mit 32-Bit / 4 GB Limit ist kostenlos für
Evaluation) ist unter <https://kx.com/> zu beziehen. Im Scaffolding
läuft der Bun-Server im `KDB_STUB=1` Modus ohne echte kdb+ Instanz.
