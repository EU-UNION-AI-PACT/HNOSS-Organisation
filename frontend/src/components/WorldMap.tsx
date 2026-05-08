// ============================================================
// WorldMap.tsx — CYBERPUNK EDITION // HOLO_MAP_RENDER
// ============================================================

import React from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Line,
  Marker,
} from "react-simple-maps";
import type { HpcNode } from "../services/api";

const GEO_URL =
  "https://raw.githubusercontent.com/lotusms/world-map-data/main/world.json";

// Seekabel-Daten (vereinfacht) // DATA_CONDUITS
const SUBMARINE_CABLES: Array<{
  from: [number, number];
  to: [number, number];
  name: string;
}> = [
  { from: [8.68, 50.11], to: [103.82, 1.35], name: "SEA-ME-WE 5 // Aether_Link" },
  { from: [8.68, 50.11], to: [-74.01, 40.71], name: "TAT-14 // Quantum_Conduit" },
  { from: [103.82, 1.35], to: [139.69, 35.69], name: "Asia-Pacific // Data_Stream" },
  { from: [-74.01, 40.71], to: [-43.17, -22.91], name: "Americas-II // Hyper_Link" },
  { from: [36.82, -1.29], to: [8.68, 50.11], name: "EASSy // Glitch_Conduit" },
];

// Kulturelle Resonanz-Punkte // ECHOES_OF_THE_PAST
const CULTURAL_ANCHORS: Array<{
  name: string;
  coordinates: [number, number];
  culture: string;
}> = [
  { name: "Babylon", coordinates: [44.42, 32.54], culture: "Sumerian // Ancient_Code" },
  { name: "Teotihuacán", coordinates: [-98.84, 19.69], culture: "Aztec // Sun_Cipher" },
  { name: "Stonehenge", coordinates: [-1.83, 51.18], culture: "Celtic // Rune_Matrix" },
  { name: "Angkor Wat", coordinates: [103.87, 13.41], culture: "Khmer // Spirit_Gate" },
  { name: "Great Zimbabwe", coordinates: [30.93, -20.27], culture: "Bantu // Ancestor_Node" },
];

interface Props {
  nodes: HpcNode[];
}

const WorldMap: React.FC<Props> = ({ nodes }) => (
  <div className="rounded-3xl border-2 border-neon-blue bg-black/50 p-2 shadow-neon text-neon-blue">
    <ComposableMap
      projectionConfig={{ scale: 170 }}
      style={{ width: "100%", height: "auto" }}
    >
      <Geographies geography={GEO_URL}>
        {({ geographies }: { geographies: Array<{ rsmKey: string }> }) =>
          geographies.map((geo) => (
            <Geography
              key={geo.rsmKey}
              geography={geo}
              fill="#0a0f1f"
              stroke="#0ff"
              strokeOpacity={0.25}
            />
          ))
        }
      </Geographies>

      {SUBMARINE_CABLES.map((c, i) => (
        <Line
          key={`cable-${i}`}
          from={c.from}
          to={c.to}
          stroke="#ff2bd6"
          strokeWidth={1}
          strokeOpacity={0.6}
          strokeLinecap="round"
        />
      ))}

      {CULTURAL_ANCHORS.map((a) => (
        <Marker key={a.name} coordinates={a.coordinates}>
          <circle r={4} fill="#f5ff00" stroke="#fff" strokeWidth={0.5} />
          <title>{`${a.name} — ${a.culture}`}</title>
        </Marker>
      ))}

      {nodes
        .filter((n) => n.coordinates)
        .map((n) => (
          <Marker key={n.node_id} coordinates={n.coordinates!}>
            <circle
              r={6}
              fill={n.status === "online" ? "#39ff14" : "#ff2bd6"}
              stroke="#fff"
              strokeWidth={0.8}
            />
            <title>{`${n.node_id} // ${n.region} // ${n.culture_tag}`}</title>
          </Marker>
        ))}
    </ComposableMap>
  </div>
);

export default WorldMap;
