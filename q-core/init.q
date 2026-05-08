/ ============================================================
/ HCOS MASTER SCHEMA // Q-CORE // CYBERPUNK EDITION
/ Spaltenbasierte In-Memory Datenbank (kdb+ / q).
/ Start:  q init.q -p 5000                (public)
/ Auth:   q init.q -p 5000 -u users.txt   (production)
/ ============================================================

/ ------------------------------------------------------------
/ 1. HPC Cluster State — keyed auf node_id
/ ------------------------------------------------------------
hpc_cluster:([node_id:`sym$()]
  ip:`sym$();
  connection_type:`sym$();       / ssh // nfs // remote_rig
  status:`sym$();                / online // offline // glitching
  cpu_cores:`int$();
  cpu_load:`float$();
  gpu_model:`sym$();
  gpu_mem_mb:`long$();
  gpu_load:`float$();
  ram_total_mb:`long$();
  ram_avail_mb:`long$();
  storage_pool_gb:`float$();
  region:`sym$();
  culture_tag:`sym$();           / see archetype-matrix.json
  last_seen:`timestamp$());

/ ------------------------------------------------------------
/ 2. Resource Waves — Zeitreihen-Puls pro Node
/ ------------------------------------------------------------
resource_waves:([] time:`timestamp$();
  node_id:`sym$();
  metric:`sym$();                / cpu_pulse // ram_flow // gpu_flux // net_conduit
  val:`float$());

/ ------------------------------------------------------------
/ 3. Storage Logs — Datenfluss pro User
/ ------------------------------------------------------------
storage_logs:([] time:`timestamp$();
  user:`sym$();
  action:`sym$();                / upload // delete // mount
  size_change:`long$();
  node_id:`sym$());

/ ------------------------------------------------------------
/ 4. User Quotas — keyed auf user_id
/ ------------------------------------------------------------
user_quotas:([user_id:`sym$()]
  max_storage_bytes:`long$();
  current_usage_bytes:`long$();
  culture_tag:`sym$();
  last_updated:`timestamp$());

/ ------------------------------------------------------------
/ 5. Login Attempts — für Glitch_Shield (Rate-Limit)
/ ------------------------------------------------------------
login_attempts:([] time:`timestamp$();
  ip:`sym$();
  user:`sym$();
  status:`sym$());               / access_granted // access_denied

/ ------------------------------------------------------------
/ 6. Wish Archive — Humanitäre Aether-Manifeste
/ ------------------------------------------------------------
wish_archive:([] time:`timestamp$();
  wish_id:`sym$();
  user_id:`sym$();
  wish_text:`sym$();
  geolocation:`sym$();
  culture_protection:`sym$();
  status:`sym$();                / pending // in_progress // fulfilled
  partner_org:`sym$());

/ ------------------------------------------------------------
/ 7. Peace Log — Aether-Wave Manifestationen
/ ------------------------------------------------------------
peace_log:([] time:`timestamp$();
  triggered_by:`sym$();
  resonance:`sym$();             / archetype kdb_vector
  duration_ms:`long$());

/ ------------------------------------------------------------
/ 8. Translations Cache — Cyber_Lingua_Bridge
/ ------------------------------------------------------------
translations_cache:([hash:`sym$()]
  source_text:`sym$();
  target_lang:`sym$();
  translated_text:`sym$();
  cached_at:`timestamp$());

/ ------------------------------------------------------------
/ Hilfs-Views // GLITCH_QUERIES
/ ------------------------------------------------------------
.hcos.clusterSummary:{[]
  select
    total_cpu_cores:sum cpu_cores,
    total_gpu_mem_tb:(sum gpu_mem_mb) % 1000000,
    total_ram_gb:(sum ram_avail_mb) % 1024,
    total_storage_tb:(sum storage_pool_gb) % 1000,
    online_nodes:count i
  from hpc_cluster where status=`online };

.hcos.recentFailedLogins:{[]
  select from login_attempts
  where time > .z.p - 00:10:00, status=`access_denied };

.hcos.peaceWavesLastHour:{[]
  select from peace_log
  where time > .z.p - 01:00:00 };

/ ------------------------------------------------------------
/ HTTP Handler (Standard kdb+ .z.ph) — optional JSON Bridge
/ ------------------------------------------------------------
.z.ph:{[x] -8!value x[0]};

0N!"[HCOS] Q-Core Schema geladen // Quantum-Core Online.";
