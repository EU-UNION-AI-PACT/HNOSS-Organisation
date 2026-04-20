// ============================================================
// useWebSocket // AETHER_LINK_HOOK
// ============================================================

import { useEffect, useRef, useState } from "react";
import type { ClusterSummary, HpcNode } from "../services/api";

const WS_URL = import.meta.env.VITE_WS_URL || "ws://localhost:3000/ws";

interface AetherState {
  summary: ClusterSummary | null;
  nodes: HpcNode[];
  connected: boolean;
}

export function useAetherStream(): AetherState {
  const [state, setState] = useState<AetherState>({
    summary: null,
    nodes: [],
    connected: false,
  });
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("hcos_token") ?? "";
    const ws = new WebSocket(`${WS_URL}?token=${encodeURIComponent(token)}`);
    wsRef.current = ws;

    ws.onopen = () => setState((s) => ({ ...s, connected: true }));
    ws.onclose = () => setState((s) => ({ ...s, connected: false }));

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(String(event.data)) as {
          type: string;
          data: unknown;
        };
        if (msg.type === "cluster_update") {
          setState((s) => ({ ...s, summary: msg.data as ClusterSummary }));
        } else if (msg.type === "nodes_update") {
          setState((s) => ({ ...s, nodes: msg.data as HpcNode[] }));
        }
      } catch {
        /* ignore */
      }
    };

    return () => ws.close();
  }, []);

  return state;
}
