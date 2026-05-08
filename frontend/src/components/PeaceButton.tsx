import React, { useState } from "react";
import { activatePeace } from "../services/api";

interface Props {
  userId: string;
}

const PeaceButton: React.FC<Props> = ({ userId }) => {
  const [activated, setActivated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trigger = async (): Promise<void> => {
    setActivated(true);
    setError(null);
    try {
      await activatePeace({ user_id: userId, resonance: "universal_angel_cipher" });
    } catch (e) {
      setError((e as Error).message);
    }
    setTimeout(() => setActivated(false), 5000);
  };

  return (
    <div className="space-y-2">
      <button
        onClick={trigger}
        className={`group relative w-full overflow-hidden rounded-full border-4 px-8 py-6 text-2xl font-black transition-all ${
          activated
            ? "border-neon-green bg-neon-green text-black animate-pulse-slow"
            : "border-neon-pink bg-black text-neon-pink hover:bg-neon-pink/10"
        }`}
      >
        {activated
          ? "☮  UNIVERSAL PEACE PROTOCOL ACTIVE  ☮"
          : "☮ Universal Peace Control ☮"}
        {activated && (
          <span className="absolute inset-0 animate-ping rounded-full bg-neon-green/30" />
        )}
      </button>
      {error && <p className="text-sm text-neon-pink">{error}</p>}
    </div>
  );
};

export default PeaceButton;
