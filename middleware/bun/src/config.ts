// ============================================================
// HCOS BUN — Config // NEON_CONFIG
// ============================================================

export const PORT = parseInt(process.env.BUN_PORT || "3000", 10);
export const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "change_me_cyber_secret_please",
);
export const KDB_HOST = process.env.KDB_HOST || "localhost";
export const KDB_PORT = parseInt(process.env.KDB_PORT || "5000", 10);
export const KDB_STUB = process.env.KDB_STUB === "1" || !process.env.KDB_STUB;
export const PULSE_INTERVAL_MS = parseInt(
  process.env.PULSE_INTERVAL_MS || "2000",
  10,
);
