// ============================================================
// HCOS REACT — GlobalCommandCenter.tsx // MATRIX_OPERATOR_VIEW
// ============================================================

import React, { useState } from "react";
import { integrateNode, login } from "../services/api";
import { useAetherStream } from "../hooks/useWebSocket";
import StatCard from "./StatCard";
import WorldMap from "./WorldMap";
import NodeTable from "./NodeTable";
import WishPortal from "./WishPortal";
import PeaceButton from "./PeaceButton";

const GlobalCommandCenter: React.FC = () => {
  const { summary, nodes, connected } = useAetherStream();
  const [newNodeIp, setNewNodeIp] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [needsLogin, setNeedsLogin] = useState(
    () => !localStorage.getItem("hcos_token"),
  );
  const [username, setUsername] = useState("operator");
  const [password, setPassword] = useState("cyber");

  const handleLogin = async () => {
    try {
      await login(username, password);
      setNeedsLogin(false);
      window.location.reload();
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const handleGlobalSync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 2000);
  };

  const handleNodeIntegration = async () => {
    if (!newNodeIp) return;
    try {
      await integrateNode({ ip: newNodeIp, connectionType: "remote_rig" });
      setNewNodeIp("");
    } catch (e) {
      alert((e as Error).message);
    }
  };

  if (needsLogin) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-2xl border-2 border-neon-pink bg-black/70 p-6 shadow-neon">
          <div className="mb-4 text-center text-neon-pink">
            <div className="text-xs uppercase tracking-widest opacity-70">
              HCOS Global Command Matrix
            </div>
            <div className="text-2xl font-black">// Access Point //</div>
          </div>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            className="mb-2 w-full rounded border border-neon-pink bg-black p-2 text-neon-pink"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="mb-4 w-full rounded border border-neon-pink bg-black p-2 text-neon-pink"
          />
          <button
            onClick={handleLogin}
            className="w-full rounded bg-neon-pink px-4 py-2 font-bold text-black hover:bg-neon-blue"
          >
            ⚡ Identity Cipher
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 min-h-screen px-4 py-6 text-neon-pink">
      {/* ---- HEADER ---- */}
      <header className="mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.3em] text-neon-blue">
            // HCOS // Glitch-Gateway //
          </div>
          <h1 className="text-4xl font-black text-neon-pink">
            Global Command Matrix
          </h1>
          <div className="text-xs opacity-70">
            Status:{" "}
            <span
              className={connected ? "text-neon-green" : "text-neon-pink"}
            >
              {connected ? "Aether-Stream ONLINE" : "Aether-Stream OFFLINE"}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleGlobalSync}
            disabled={isSyncing}
            className="rounded border-2 border-neon-blue bg-black px-4 py-2 text-neon-blue hover:bg-neon-blue/10 disabled:opacity-50"
          >
            {isSyncing ? "// Syncing …" : "⟳ Global Sync"}
          </button>
          <button
            onClick={() => {
              localStorage.removeItem("hcos_token");
              window.location.reload();
            }}
            className="rounded border-2 border-neon-pink bg-black px-4 py-2 text-neon-pink hover:bg-neon-pink/10"
          >
            ⏻ Disconnect
          </button>
        </div>
      </header>

      {/* ---- STATS ---- */}
      <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="CPU Cores"
          value={summary?.total_cpu_cores ?? 0}
          unit="Quantum"
          glow="pink"
        />
        <StatCard
          label="GPU Memory"
          value={(summary?.total_gpu_mem_tb ?? 0).toFixed(3)}
          unit="TB"
          glow="blue"
        />
        <StatCard
          label="RAM Pool"
          value={(summary?.total_ram_gb ?? 0).toFixed(1)}
          unit="GB"
          glow="green"
        />
        <StatCard
          label="Storage"
          value={(summary?.total_storage_tb ?? 0).toFixed(2)}
          unit="TB"
          glow="yellow"
        />
        <StatCard
          label="Online Nodes"
          value={summary?.online_nodes ?? 0}
          unit="⬢"
          glow="pink"
        />
      </section>

      {/* ---- MAP + NODE TABLE ---- */}
      <section className="mb-6 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <WorldMap nodes={nodes} />
        </div>
        <NodeTable nodes={nodes} />
      </section>

      {/* ---- INTEGRATE + WISH + PEACE ---- */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border-2 border-neon-blue bg-black/60 p-5 shadow-neon text-neon-blue">
          <div className="mb-3 text-sm uppercase tracking-widest opacity-70">
            Node Injection // Remote Rig
          </div>
          <input
            value={newNodeIp}
            onChange={(e) => setNewNodeIp(e.target.value)}
            placeholder="IP-Adresse des Remote-Nodes"
            className="mb-2 w-full rounded border border-neon-blue bg-black p-2 text-neon-blue placeholder-neon-blue/50"
          />
          <button
            onClick={handleNodeIntegration}
            className="w-full rounded bg-neon-blue px-4 py-2 font-bold text-black hover:bg-neon-green"
          >
            ⚡ Integrate Node
          </button>
        </div>

        <WishPortal />

        <div className="rounded-2xl border-2 border-neon-pink bg-black/60 p-5 shadow-neon">
          <div className="mb-3 text-sm uppercase tracking-widest opacity-70">
            Harmony Protocol Activator
          </div>
          <PeaceButton userId={username} />
        </div>
      </section>

      <footer className="mt-8 text-center text-xs opacity-50">
        // POWERED BY HNOSS // Ghost in the Shell //{" "}
        Version 1.0 Glitch-Edition //
      </footer>
    </div>
  );
};

export default GlobalCommandCenter;
