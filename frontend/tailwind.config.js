/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "neon-pink": "#ff2bd6",
        "neon-blue": "#00f0ff",
        "neon-green": "#39ff14",
        "neon-yellow": "#f5ff00",
        "dark-grid": "#06070d",
      },
      fontFamily: {
        cyberpunk: ["Orbitron", "ui-monospace", "monospace"],
      },
      boxShadow: {
        neon: "0 0 12px currentColor, 0 0 24px currentColor",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
};
