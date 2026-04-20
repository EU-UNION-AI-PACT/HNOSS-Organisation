import React from "react";

interface Props {
  label: string;
  value: string | number;
  unit?: string;
  glow?: "pink" | "blue" | "green" | "yellow";
}

const GLOW_CLASSES: Record<NonNullable<Props["glow"]>, string> = {
  pink: "text-neon-pink border-neon-pink",
  blue: "text-neon-blue border-neon-blue",
  green: "text-neon-green border-neon-green",
  yellow: "text-neon-yellow border-neon-yellow",
};

const StatCard: React.FC<Props> = ({ label, value, unit, glow = "pink" }) => (
  <div
    className={`rounded-2xl border-2 bg-black/60 p-5 backdrop-blur shadow-neon ${GLOW_CLASSES[glow]}`}
  >
    <div className="text-xs uppercase tracking-widest opacity-70">{label}</div>
    <div className="mt-2 font-black text-3xl">
      {value}
      {unit && <span className="ml-1 text-base opacity-70">{unit}</span>}
    </div>
  </div>
);

export default StatCard;
