// ============================================================
// HCOS ETL Pipeline — Aether_Harvest // CHRONOS_CYCLE
// ------------------------------------------------------------
// Stündlicher Job:
//  1. Wünsche aus Bun-API extrahieren
//  2. Mit kulturellen Resonanz-Vektoren anreichern
//  3. Als CSV an Partner-URL pushen (oder lokal schreiben)
// ============================================================

import archetypeMatrix from "../archetype-matrix.json" with { type: "json" };

const BUN_API = process.env.HCOS_API_URL ?? "http://localhost:3000";
const PARTNER_URL = process.env.ETL_PARTNER_URL ?? "";
const INTERVAL_MS = parseInt(process.env.ETL_INTERVAL_MS ?? "3600000", 10);
const CSV_OUTPUT_PATH = process.env.ETL_CSV_PATH ?? "./out/wishes.csv";

interface Wish {
  id: string;
  user_id: string;
  wish_text: string;
  geolocation: string;
  culture_protection: string;
  status: string;
  created_at: string;
}

interface TransformedWish extends Wish {
  archetype_resonance: string;
  solar_timestamp: string;
}

function mapResonance(geo: string): string {
  const pm = archetypeMatrix.protection_map as Record<string, string>;
  return pm[geo] ?? pm._default;
}

async function extractWishes(token: string): Promise<Wish[]> {
  const res = await fetch(`${BUN_API}/api/wishes`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error(`[ETL] extract failed: ${res.status} ${await res.text()}`);
  }
  const data = (await res.json()) as { wishes: Wish[] };
  return data.wishes ?? [];
}

function transformWish(w: Wish): TransformedWish {
  return {
    ...w,
    archetype_resonance: mapResonance(w.geolocation),
    solar_timestamp: new Date().toISOString(),
  };
}

function toCsv(rows: TransformedWish[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]!);
  const esc = (v: unknown) =>
    `"${String(v ?? "").replace(/"/g, '""').replace(/\n/g, " ")}"`;
  const lines = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => esc((r as Record<string, unknown>)[h])).join(",")),
  ];
  return lines.join("\n");
}

async function loadToPartners(rows: TransformedWish[]): Promise<void> {
  const csv = toCsv(rows);

  // 1. Lokal schreiben
  try {
    const dir = CSV_OUTPUT_PATH.replace(/\/[^/]+$/, "");
    await Bun.write(CSV_OUTPUT_PATH, csv);
    console.log(`[ETL] ${rows.length} Wünsche → ${CSV_OUTPUT_PATH}`);
    void dir;
  } catch (e) {
    console.error(`[ETL] CSV write failed: ${(e as Error).message}`);
  }

  // 2. An Partner pushen (falls konfiguriert)
  if (PARTNER_URL) {
    try {
      const res = await fetch(PARTNER_URL, {
        method: "POST",
        headers: { "Content-Type": "text/csv" },
        body: csv,
      });
      console.log(`[ETL] Partner-Push (${PARTNER_URL}): ${res.status}`);
    } catch (e) {
      console.error(`[ETL] Partner-Push failed: ${(e as Error).message}`);
    }
  }
}

async function runCycle(): Promise<void> {
  console.log("[ETL] Starte stündlichen Wunsch-Export // Initiating Aether_Harvest...");
  const token = process.env.ETL_TOKEN ?? "";
  try {
    const wishes = await extractWishes(token);
    const transformed = wishes.map(transformWish);
    await loadToPartners(transformed);
    console.log(`[ETL] ${transformed.length} Wünsche verarbeitet // Manifests Processed.`);
  } catch (e) {
    console.error(`[ETL] Zyklus-Fehler: ${(e as Error).message}`);
  }
}

// Startup
void runCycle();
setInterval(() => {
  void runCycle();
}, INTERVAL_MS);
