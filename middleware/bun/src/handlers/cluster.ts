// ============================================================
// HCOS BUN — Cluster // NODE_SWARM_CONTROL
// ============================================================

import { getClusterSummary, listNodes, upsertNode } from "../services/kdb.ts";

export async function handleClusterStatus(
  _req: Request,
  headers: Record<string, string>,
): Promise<Response> {
  const summary = await getClusterSummary();
  const nodes = await listNodes();
  return Response.json({ summary, nodes }, { headers });
}

export async function handleNodeIntegration(
  req: Request,
  headers: Record<string, string>,
): Promise<Response> {
  const body = (await req.json()) as {
    ip?: string;
    node_id?: string;
    region?: string;
    connectionType?: string;
    cpu_cores?: number;
    ram_total_mb?: number;
    storage_pool_gb?: number;
  };

  if (!body.ip && !body.node_id) {
    return Response.json(
      { error: "ip oder node_id erforderlich" },
      { status: 400, headers },
    );
  }

  const nodeId = body.node_id ?? `node_${body.ip!.replace(/\./g, "_")}`;
  await upsertNode({
    node_id: nodeId,
    ip: body.ip ?? "",
    connection_type: body.connectionType ?? "remote_rig",
    status: "online",
    cpu_cores: body.cpu_cores ?? 0,
    ram_total_mb: body.ram_total_mb ?? 0,
    ram_avail_mb: body.ram_total_mb ?? 0,
    storage_pool_gb: body.storage_pool_gb ?? 0,
    region: body.region ?? "unknown",
  });

  return Response.json({ success: true, node_id: nodeId }, { headers });
}
