// ============================================================
// HCOS API Client // DATA_CONDUIT_SERVICE
// ============================================================

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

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

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem("hcos_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function login(
  username: string,
  password: string,
): Promise<string> {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error(`Login fehlgeschlagen: ${res.status}`);
  const data = (await res.json()) as { token: string };
  localStorage.setItem("hcos_token", data.token);
  return data.token;
}

export async function fetchClusterStatus(): Promise<{
  summary: ClusterSummary;
  nodes: HpcNode[];
}> {
  const res = await fetch(`${API_URL}/api/cluster/status`, {
    headers: { "Content-Type": "application/json", ...authHeaders() },
  });
  if (!res.ok) throw new Error(`Cluster-Status Fehler: ${res.status}`);
  return (await res.json()) as { summary: ClusterSummary; nodes: HpcNode[] };
}

export async function integrateNode(payload: {
  ip: string;
  region?: string;
  connectionType?: string;
}): Promise<{ success: boolean; node_id: string }> {
  const res = await fetch(`${API_URL}/api/cluster/integrate`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Node-Integration fehlgeschlagen: ${res.status}`);
  return (await res.json()) as { success: boolean; node_id: string };
}

export async function submitWish(payload: {
  user_id: string;
  wish_text: string;
  geolocation?: string;
}): Promise<unknown> {
  const res = await fetch(`${API_URL}/api/wishes`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Wunsch-Übertragung fehlgeschlagen: ${res.status}`);
  return res.json();
}

export async function translateText(payload: {
  text: string;
  region?: string;
  to?: string;
  from?: string;
}): Promise<{ original: string; translated: string; target_lang: string }> {
  const res = await fetch(`${API_URL}/api/translate`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Translate-Fehler: ${res.status}`);
  return (await res.json()) as {
    original: string;
    translated: string;
    target_lang: string;
  };
}

export async function activatePeace(payload: {
  user_id: string;
  resonance?: string;
  duration_ms?: number;
}): Promise<{ activated: boolean }> {
  const res = await fetch(`${API_URL}/api/peace`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Peace-Protocol Fehler: ${res.status}`);
  return (await res.json()) as { activated: boolean };
}
