import React from "react";
import type { HpcNode } from "../services/api";

interface Props {
  nodes: HpcNode[];
}

const NodeTable: React.FC<Props> = ({ nodes }) => (
  <div className="rounded-2xl border-2 border-neon-green bg-black/60 p-4 shadow-neon text-neon-green">
    <div className="mb-3 text-sm uppercase tracking-widest opacity-70">
      Node Swarm // Echtzeit-Status
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="text-neon-blue">
            <th className="py-2">Node</th>
            <th>Region</th>
            <th>Cores</th>
            <th>CPU</th>
            <th>GPU</th>
            <th>RAM (GB)</th>
            <th>Culture</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {nodes.length === 0 ? (
            <tr>
              <td colSpan={8} className="py-4 text-center opacity-60">
                … warte auf Aether-Puls …
              </td>
            </tr>
          ) : (
            nodes.map((n) => (
              <tr key={n.node_id} className="border-t border-neon-green/20">
                <td className="py-2 font-bold">{n.node_id}</td>
                <td>{n.region}</td>
                <td>{n.cpu_cores}</td>
                <td>{(n.cpu_load * 100).toFixed(0)}%</td>
                <td>{n.gpu_model}</td>
                <td>{Math.round(n.ram_avail_mb / 1024)}</td>
                <td className="text-neon-yellow">{n.culture_tag}</td>
                <td
                  className={
                    n.status === "online" ? "text-neon-green" : "text-neon-pink"
                  }
                >
                  {n.status}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);

export default NodeTable;
