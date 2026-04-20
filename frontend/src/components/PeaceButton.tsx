import React, { useState } from "react";

const PeaceButton: React.FC = () => {
  const [activated, setActivated] = useState(false);

  const trigger = () => {
    setActivated(true);
    setTimeout(() => setActivated(false), 5000);
  };

  return (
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
  );
};

export default PeaceButton;
