import React, { useState } from "react";
import { submitWish } from "../services/api";

const GEO_OPTIONS = [
  { code: "EU_DE", label: "Europa / Deutschland" },
  { code: "AS_CN", label: "Asien / China" },
  { code: "AF_KE", label: "Afrika / Kenia" },
  { code: "NA_US", label: "Nordamerika / USA" },
  { code: "SA_BR", label: "Südamerika / Brasilien" },
  { code: "OC_AU", label: "Ozeanien / Australien" },
];

const WishPortal: React.FC = () => {
  const [userId, setUserId] = useState("");
  const [wish, setWish] = useState("");
  const [geo, setGeo] = useState("EU_DE");
  const [status, setStatus] = useState<string | null>(null);

  const submit = async () => {
    if (!userId || !wish) return;
    try {
      await submitWish({ user_id: userId, wish_text: wish, geolocation: geo });
      setStatus("Wunsch aktiviert // Der Rote Stern fliegt.");
      setWish("");
    } catch (e) {
      setStatus(`Fehler: ${(e as Error).message}`);
    }
  };

  return (
    <div className="rounded-2xl border-2 border-neon-yellow bg-black/60 p-5 shadow-neon text-neon-yellow">
      <div className="mb-3 text-sm uppercase tracking-widest opacity-70">
        Aether Manifest Interface // Wunsch-Portal
      </div>
      <div className="space-y-2">
        <input
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          placeholder="User-ID"
          className="w-full rounded border border-neon-yellow bg-black/80 p-2 text-neon-yellow placeholder-neon-yellow/50"
        />
        <textarea
          value={wish}
          onChange={(e) => setWish(e.target.value)}
          placeholder="Dein Wunsch für die Welt …"
          rows={3}
          className="w-full rounded border border-neon-yellow bg-black/80 p-2 text-neon-yellow placeholder-neon-yellow/50"
        />
        <select
          value={geo}
          onChange={(e) => setGeo(e.target.value)}
          className="w-full rounded border border-neon-yellow bg-black/80 p-2 text-neon-yellow"
        >
          {GEO_OPTIONS.map((o) => (
            <option key={o.code} value={o.code}>
              {o.label}
            </option>
          ))}
        </select>
        <button
          onClick={submit}
          className="w-full rounded bg-neon-yellow px-4 py-2 font-bold text-black hover:bg-neon-green"
        >
          🌟 Manifestieren
        </button>
        {status && <div className="mt-2 text-xs">{status}</div>}
      </div>
    </div>
  );
};

export default WishPortal;
