// ============================================================
// HCOS BUN — kdb+ Link // Q-CORE_LINK
// ------------------------------------------------------------
// When KDB_STUB=1 (default), all queries resolve against an
// in-memory fake that mimics the `hpc_cluster` / `resource_waves`
// / `user_quotas` tables. When KDB_STUB=0, queries are forwarded
// to a real kdb+ instance over its HTTP JSON endpoint
// (.z.ph / .z.pp), which works without a native C driver.
// ============================================================

import { KDB_HOST, KDB_PORT, KDB_STUB } from "../config.ts";

export interface ClusterSummary {
  total_cpu_cores: number;
  total_gpu_mem_tb: number;
  total_ram_gb: number;
  total_storage_tb: number;
  online_nodes: number;
}

export interface HpcNode {
  node_id: string;
  ip: string;
  connection_type: string;
  status: "online" | "offline" | "glitching";
  cpu_cores: number;
  cpu_load: number;
  gpu_model: string;
  gpu_mem_mb: number;
  gpu_load: number;
  ram_total_mb: number;
  ram_avail_mb: number;
  storage_pool_gb: number;
  region: string;
  culture_tag: string;
  last_seen: string;
  coordinates?: [number, number];
}

// ------------------------------------------------------------
// In-memory stub store // AETHER_ECHO
// ------------------------------------------------------------
const stubNodes = new Map<string, HpcNode>();

function seedStub(): void {
  const seed: HpcNode[] = [
    {
      node_id: "neo_berlin_01",
      ip: "10.0.0.11",
      connection_type: "remote_rig",
      status: "online",
      cpu_cores: 32,
      cpu_load: 0.42,
      gpu_model: "RTX_6090",
      gpu_mem_mb: 48000,
      gpu_load: 0.35,
      ram_total_mb: 262144,
      ram_avail_mb: 180000,
      storage_pool_gb: 12000,
      region: "EU-DE",
      culture_tag: "valhalla_guard",
      last_seen: new Date().toISOString(),
      coordinates: [13.405, 52.52],
    },
    {
      node_id: "shanghai_grid_07",
      ip: "10.0.0.42",
      connection_type: "remote_rig",
      status: "online",
      cpu_cores: 64,
      cpu_load: 0.71,
      gpu_model: "H100",
      gpu_mem_mb: 80000,
      gpu_load: 0.88,
      ram_total_mb: 524288,
      ram_avail_mb: 260000,
      storage_pool_gb: 40000,
      region: "CN-SH",
      culture_tag: "confucian_weight",
      last_seen: new Date().toISOString(),
      coordinates: [121.47, 31.23],
    },
    {
      node_id: "nairobi_dust_03",
      ip: "10.0.0.77",
      connection_type: "ssh",
      status: "online",
      cpu_cores: 16,
      cpu_load: 0.18,
      gpu_model: "none",
      gpu_mem_mb: 0,
      gpu_load: 0,
      ram_total_mb: 65536,
      ram_avail_mb: 50000,
      storage_pool_gb: 4000,
      region: "AF-KE",
      culture_tag: "ubuntu_factor",
      last_seen: new Date().toISOString(),
      coordinates: [36.82, -1.29],
    },
  ];
  for (const n of seed) stubNodes.set(n.node_id, n);
}
seedStub();

// ------------------------------------------------------------
// Public Interface
// ------------------------------------------------------------
export async function getClusterSummary(): Promise<ClusterSummary> {
  if (KDB_STUB) return summaryFromStub();
  return kdbHttp<ClusterSummary>(
    "select " +
      "total_cpu_cores:sum cpu_cores," +
      "total_gpu_mem_tb:(sum gpu_mem_mb)%1000000," +
      "total_ram_gb:(sum ram_avail_mb)%1024," +
      "total_storage_tb:(sum storage_pool_gb)%1000," +
      "online_nodes:count i " +
      "from hpc_cluster where status=`online",
  );
}

export async function listNodes(): Promise<HpcNode[]> {
  if (KDB_STUB) return Array.from(stubNodes.values());
  return kdbHttp<HpcNode[]>("select from hpc_cluster");
}

export async function upsertNode(node: Partial<HpcNode> & { node_id: string }): Promise<void> {
  if (KDB_STUB) {
    const prev = stubNodes.get(node.node_id);
    stubNodes.set(node.node_id, {
      ...(prev ?? emptyNode(node.node_id)),
      ...node,
      last_seen: new Date().toISOString(),
    });
    return;
  }
  const q = `\`hpc_cluster upsert (\`${node.node_id}; \`${node.ip ?? ""}; ` +
    `\`${node.connection_type ?? "remote_rig"}; \`${node.status ?? "online"}; ` +
    `${node.cpu_cores ?? 0}; ${node.cpu_load ?? 0.0}; \`${node.gpu_model ?? "none"}; ` +
    `${node.gpu_mem_mb ?? 0}; ${node.gpu_load ?? 0.0}; ${node.ram_total_mb ?? 0}; ` +
    `${node.ram_avail_mb ?? 0}; ${node.storage_pool_gb ?? 0.0}; ` +
    `\`${node.region ?? "unknown"}; \`${node.culture_tag ?? "universal_angel_cipher"}; .z.p)`;
  await kdbHttp<unknown>(q);
}

export async function recordPulse(nodeId: string, metric: string, val: number): Promise<void> {
  if (KDB_STUB) return;
  await kdbHttp<unknown>(
    `\`resource_waves insert (.z.p; \`${nodeId}; \`${metric}; ${val})`,
  );
}

export async function checkUserExists(username: string): Promise<boolean> {
  if (KDB_STUB) {
    // In stub mode, accept any username that isn't obviously empty.
    return typeof username === "string" && username.trim().length > 0;
  }
  const res = await kdbHttp<Array<Record<string, unknown>>>(
    `select from user_quotas where user_id=\`${username}`,
  );
  return Array.isArray(res) && res.length > 0;
}

// ------------------------------------------------------------
// Internals
// ------------------------------------------------------------
function emptyNode(id: string): HpcNode {
  return {
    node_id: id,
    ip: "",
    connection_type: "remote_rig",
    status: "online",
    cpu_cores: 0,
    cpu_load: 0,
    gpu_model: "none",
    gpu_mem_mb: 0,
    gpu_load: 0,
    ram_total_mb: 0,
    ram_avail_mb: 0,
    storage_pool_gb: 0,
    region: "unknown",
    culture_tag: "universal_angel_cipher",
    last_seen: new Date().toISOString(),
  };
}

function summaryFromStub(): ClusterSummary {
  const online = Array.from(stubNodes.values()).filter((n) => n.status === "online");
  return {
    total_cpu_cores: online.reduce((s, n) => s + n.cpu_cores, 0),
    total_gpu_mem_tb: online.reduce((s, n) => s + n.gpu_mem_mb, 0) / 1_000_000,
    total_ram_gb: online.reduce((s, n) => s + n.ram_avail_mb, 0) / 1024,
    total_storage_tb: online.reduce((s, n) => s + n.storage_pool_gb, 0) / 1000,
    online_nodes: online.length,
  };
}

async function kdbHttp<T>(qExpr: string): Promise<T> {
  const url = `http://${KDB_HOST}:${KDB_PORT}/.json?${encodeURIComponent(qExpr)}`;
  const res = await fetch(url, { method: "GET" });
  if (!res.ok) {
    throw new Error(`[kdb+] HTTP ${res.status}: ${await res.text()}`);
  }
  return (await res.json()) as T;
}
