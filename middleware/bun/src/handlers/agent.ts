// ============================================================
// HCOS BUN — Agent Uplink // AGENT_UPLINK
// ============================================================

import { recordPulse, upsertNode } from "../services/kdb.ts";

export interface AgentReport {
  nodeId: string;
  ip: string;
  region: string;
  cpuCores: number;
  cpuLoad: number;
  ramTotalMb: number;
  ramAvailMb: number;
  storageGb: number;
  gpuModel: string;
  gpuMemMb: number;
  gpuLoad: number;
}

export async function handleAgentReport(
  req: Request,
  headers: Record<string, string>,
): Promise<Response> {
  const report = (await req.json()) as AgentReport;
  if (!report?.nodeId) {
    return Response.json(
      { error: "nodeId required" },
      { status: 400, headers },
    );
  }

  await upsertNode({
    node_id: report.nodeId,
    ip: report.ip,
    connection_type: "remote_rig",
    status: "online",
    cpu_cores: report.cpuCores,
    cpu_load: report.cpuLoad,
    gpu_model: report.gpuModel,
    gpu_mem_mb: report.gpuMemMb,
    gpu_load: report.gpuLoad,
    ram_total_mb: report.ramTotalMb,
    ram_avail_mb: report.ramAvailMb,
    storage_pool_gb: report.storageGb,
    region: report.region,
  });

  await recordPulse(report.nodeId, "cpu_pulse", report.cpuLoad);
  await recordPulse(report.nodeId, "gpu_flux", report.gpuLoad);

  return Response.json({ received: true }, { headers });
}
