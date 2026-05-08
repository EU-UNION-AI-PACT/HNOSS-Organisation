// ============================================================
// HCOS BUN — Handler Unit Tests
// ============================================================

import { describe, expect, it, beforeAll } from "bun:test";

process.env.KDB_STUB = "1";
process.env.JWT_SECRET = "hcos_test_secret_key_min_32_chars_long";

import { handleLogin } from "../src/handlers/auth.ts";
import {
  handleClusterStatus,
  handleNodeIntegration,
} from "../src/handlers/cluster.ts";
import { handleAgentReport } from "../src/handlers/agent.ts";
import { handleWishSubmit, handleWishList } from "../src/handlers/wish.ts";
import { handleTranslate } from "../src/handlers/translate.ts";
import { makePeaceHandler, getPeaceLog } from "../src/handlers/peace.ts";

const headers = { "content-type": "application/json" };

function jsonReq(url: string, method: string, body?: unknown): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

describe("auth", () => {
  it("rejects missing credentials", async () => {
    const res = await handleLogin(
      jsonReq("http://x/auth/login", "POST", { username: "neo" }),
      headers,
    );
    expect(res.status).toBe(400);
  });

  it("rejects malformed body", async () => {
    const res = await handleLogin(
      new Request("http://x/auth/login", {
        method: "POST",
        body: "not-json",
      }),
      headers,
    );
    expect(res.status).toBe(400);
  });

  it("issues JWT for stub user", async () => {
    const res = await handleLogin(
      jsonReq("http://x/auth/login", "POST", {
        username: "neo",
        password: "matrix",
      }),
      headers,
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { token?: string };
    expect(body.token).toMatch(/^eyJ/);
  });
});

describe("cluster", () => {
  it("returns summary + nodes (stub seeded)", async () => {
    const res = await handleClusterStatus(
      jsonReq("http://x/api/cluster/status", "GET"),
      headers,
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      summary: { online_nodes: number; total_cpu_cores: number };
      nodes: unknown[];
    };
    expect(body.summary.online_nodes).toBeGreaterThanOrEqual(3);
    expect(body.summary.total_cpu_cores).toBeGreaterThan(0);
    expect(Array.isArray(body.nodes)).toBe(true);
  });

  it("integrates a new node", async () => {
    const res = await handleNodeIntegration(
      jsonReq("http://x/api/cluster/integrate", "POST", {
        ip: "10.0.0.99",
        region: "EU-DE",
        connectionType: "wifi",
      }),
      headers,
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { success: boolean; node_id: string };
    expect(body.success).toBe(true);
    expect(body.node_id.length).toBeGreaterThan(0);
  });
});

describe("agent report", () => {
  it("accepts a pulse report", async () => {
    const res = await handleAgentReport(
      jsonReq("http://x/agent/report", "POST", {
        nodeId: "test_node_001",
        ip: "10.0.0.42",
        cpuCores: 8,
        cpuLoad: 0.42,
        ramTotalMb: 16384,
        ramAvailMb: 8192,
        storageGb: 512,
        gpuModel: "stub_gpu",
        gpuMemMb: 8192,
        gpuLoad: 0.31,
      }),
      headers,
    );
    expect(res.status).toBe(200);
  });
});

describe("wishes", () => {
  it("submits and lists a wish", async () => {
    const submit = await handleWishSubmit(
      jsonReq("http://x/api/wishes", "POST", {
        user_id: "test_user",
        wish_text: "world peace",
        geo: "EU-DE",
      }),
      headers,
    );
    expect(submit.status).toBe(200);
    const submitted = (await submit.json()) as { wish?: { id: string } };
    expect(submitted.wish?.id).toBeDefined();

    const list = await handleWishList(
      jsonReq("http://x/api/wishes", "GET"),
      headers,
    );
    expect(list.status).toBe(200);
    const body = (await list.json()) as { wishes: { id: string }[] };
    expect(body.wishes.length).toBeGreaterThanOrEqual(1);
  });
});

describe("translate", () => {
  it("translates text using region map", async () => {
    const res = await handleTranslate(
      jsonReq("http://x/api/translate", "POST", {
        text: "hello world",
        region: "CN-SH",
      }),
      headers,
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { translated: string; target_lang: string };
    expect(body.target_lang).toBe("zh");
    expect(body.translated).toContain("[ZH]");
  });

  it("rejects empty text", async () => {
    const res = await handleTranslate(
      jsonReq("http://x/api/translate", "POST", {}),
      headers,
    );
    expect(res.status).toBe(400);
  });
});

describe("peace protocol", () => {
  it("activates a wave and broadcasts", async () => {
    let captured: { type: string } | null = null;
    const handler = makePeaceHandler((evt) => {
      captured = evt;
    });
    const res = await handler(
      jsonReq("http://x/api/peace", "POST", {
        user_id: "guardian",
        resonance: "valhalla_guard",
      }),
      headers,
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      activated: boolean;
      wave: { resonance: string };
    };
    expect(body.activated).toBe(true);
    expect(body.wave.resonance).toBe("valhalla_guard");
    expect(captured).not.toBeNull();
    expect((captured as { type: string } | null)?.type).toBe("peace_wave");
    expect(getPeaceLog().length).toBeGreaterThanOrEqual(1);
  });
});
