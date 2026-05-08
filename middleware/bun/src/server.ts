// ============================================================
// HCOS BUN MIDDLEWARE — CYBERPUNK EDITION // SERVER_MAIN.TS
// ------------------------------------------------------------
// Glitch-Gateway: JWT Auth + REST + WebSocket Aether-Stream.
// ============================================================

import { jwtVerify } from "jose";
import type { ServerWebSocket } from "bun";

import { JWT_SECRET, PORT, PULSE_INTERVAL_MS, KDB_STUB } from "./config.ts";
import { allow as rateAllow } from "./middleware/rateLimit.ts";
import { handleLogin } from "./handlers/auth.ts";
import {
  handleClusterStatus,
  handleNodeIntegration,
} from "./handlers/cluster.ts";
import { handleAgentReport } from "./handlers/agent.ts";
import { handleWishList, handleWishSubmit } from "./handlers/wish.ts";
import { handleTranslate } from "./handlers/translate.ts";
import {
  handlePeaceLog,
  makePeaceHandler,
  type PeaceWave,
} from "./handlers/peace.ts";
import { getClusterSummary, listNodes } from "./services/kdb.ts";

interface WsData {
  userId: string;
}

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

const activeConnections = new Map<string, ServerWebSocket<WsData>>();

function broadcast(event: { type: string; data: PeaceWave }): void {
  const payload = JSON.stringify(event);
  for (const ws of activeConnections.values()) ws.send(payload);
}

const handlePeaceTrigger = makePeaceHandler(broadcast);

const server = Bun.serve<WsData, never>({
  port: PORT,

  async fetch(req, srv) {
    const url = new URL(req.url);
    const method = req.method;
    const ip =
      req.headers.get("x-forwarded-for") ??
      srv.requestIP(req)?.address ??
      "unknown";

    if (method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (!rateAllow(ip)) {
      return new Response("Rate Limit // Glitch Detected", {
        status: 429,
        headers: corsHeaders,
      });
    }

    // --- Public endpoints -------------------------------------------------
    if (url.pathname === "/health" && method === "GET") {
      return Response.json(
        { status: "online", stub: KDB_STUB, time: new Date().toISOString() },
        { headers: corsHeaders },
      );
    }

    if (url.pathname === "/auth/login" && method === "POST") {
      return handleLogin(req, corsHeaders);
    }

    if (url.pathname === "/agent/report" && method === "POST") {
      return handleAgentReport(req, corsHeaders);
    }

    // --- WebSocket upgrade (JWT protected) --------------------------------
    if (url.pathname === "/ws") {
      const token = url.searchParams.get("token");
      if (!token) {
        return new Response("Unauthorized // Access Denied", {
          status: 401,
          headers: corsHeaders,
        });
      }
      try {
        const { payload } = await jwtVerify(token, JWT_SECRET);
        const userId = String(payload.sub ?? "anonymous");
        if (srv.upgrade(req, { data: { userId } })) return;
        return new Response("WS upgrade failed", {
          status: 500,
          headers: corsHeaders,
        });
      } catch {
        return new Response("Invalid Token // Glitch Detected", {
          status: 403,
          headers: corsHeaders,
        });
      }
    }

    // --- Authenticated REST -----------------------------------------------
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response("Unauthorized // Missing Bearer", {
        status: 401,
        headers: corsHeaders,
      });
    }
    try {
      await jwtVerify(authHeader.slice(7), JWT_SECRET);
    } catch {
      return new Response("Unauthorized // Token Rejected", {
        status: 401,
        headers: corsHeaders,
      });
    }

    if (url.pathname === "/api/cluster/status" && method === "GET") {
      return handleClusterStatus(req, corsHeaders);
    }
    if (url.pathname === "/api/cluster/integrate" && method === "POST") {
      return handleNodeIntegration(req, corsHeaders);
    }
    if (url.pathname === "/api/wishes" && method === "GET") {
      return handleWishList(req, corsHeaders);
    }
    if (url.pathname === "/api/wishes" && method === "POST") {
      return handleWishSubmit(req, corsHeaders);
    }
    if (url.pathname === "/api/translate" && method === "POST") {
      return handleTranslate(req, corsHeaders);
    }
    if (url.pathname === "/api/peace" && method === "POST") {
      return handlePeaceTrigger(req, corsHeaders);
    }
    if (url.pathname === "/api/peace" && method === "GET") {
      return handlePeaceLog(req, corsHeaders);
    }

    return new Response("Not Found // Data Void", {
      status: 404,
      headers: corsHeaders,
    });
  },

  websocket: {
    async open(ws) {
      activeConnections.set(ws.data.userId, ws);
      console.log(
        `[WS] Aether-Kanal geöffnet // User=${ws.data.userId} (${activeConnections.size} aktiv)`,
      );
      await pushClusterStatus(ws);
    },

    async message(ws, raw) {
      try {
        const msg = JSON.parse(String(raw)) as { type?: string };
        if (msg.type === "request_sync") {
          await pushClusterStatus(ws);
        }
      } catch {
        /* ignore malformed frames */
      }
    },

    close(ws) {
      activeConnections.delete(ws.data.userId);
      console.log(
        `[WS] Aether-Kanal geschlossen // User=${ws.data.userId} (${activeConnections.size} aktiv)`,
      );
    },
  },
});

async function pushClusterStatus(ws: ServerWebSocket<WsData>): Promise<void> {
  const summary = await getClusterSummary();
  const nodes = await listNodes();
  ws.send(JSON.stringify({ type: "cluster_update", data: summary }));
  ws.send(JSON.stringify({ type: "nodes_update", data: nodes }));
}

async function broadcastClusterUpdate(): Promise<void> {
  if (activeConnections.size === 0) return;
  const summary = await getClusterSummary();
  const nodes = await listNodes();
  const updates = [
    JSON.stringify({ type: "cluster_update", data: summary }),
    JSON.stringify({ type: "nodes_update", data: nodes }),
  ];
  for (const ws of activeConnections.values()) {
    for (const u of updates) ws.send(u);
  }
}

setInterval(broadcastClusterUpdate, PULSE_INTERVAL_MS);

console.log(
  `[HCOS] Glitch-Gateway läuft auf Port ${server.port} // Stub=${KDB_STUB}`,
);
