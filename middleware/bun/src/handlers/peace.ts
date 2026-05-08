// ============================================================
// HCOS BUN — Peace Protocol // UNIVERSAL_HARMONY_ACTIVATOR
// ------------------------------------------------------------
// Triggert eine Aether-Wave: Broadcast-Event an alle WS-Clients
// und schreibt Eintrag in das wish_archive (oder Stub).
// ============================================================

export interface PeaceWave {
  triggered_at: string;
  triggered_by: string;
  resonance: string;
  duration_ms: number;
}

const peaceLog: PeaceWave[] = [];

export type Broadcaster = (event: { type: string; data: PeaceWave }) => void;

export function makePeaceHandler(broadcast: Broadcaster) {
  return async function handlePeaceTrigger(
    req: Request,
    headers: Record<string, string>,
  ): Promise<Response> {
    const body = (await req.json().catch(() => ({}))) as {
      user_id?: string;
      resonance?: string;
      duration_ms?: number;
    };

    const wave: PeaceWave = {
      triggered_at: new Date().toISOString(),
      triggered_by: body.user_id ?? "anonymous",
      resonance: body.resonance ?? "universal_angel_cipher",
      duration_ms: body.duration_ms ?? 5000,
    };

    peaceLog.push(wave);
    if (peaceLog.length > 100) peaceLog.splice(0, peaceLog.length - 100);

    broadcast({ type: "peace_wave", data: wave });

    return Response.json(
      { activated: true, wave, log_size: peaceLog.length },
      { headers },
    );
  };
}

export function getPeaceLog(): PeaceWave[] {
  return [...peaceLog];
}

export async function handlePeaceLog(
  _req: Request,
  headers: Record<string, string>,
): Promise<Response> {
  return Response.json({ waves: getPeaceLog() }, { headers });
}
