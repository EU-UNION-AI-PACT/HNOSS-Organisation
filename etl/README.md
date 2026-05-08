# ETL Pipeline — Aether_Harvest

Stündlicher Job, der Wünsche aus der Bun-API zieht, mit Archetypen-
Resonanz-Vektoren anreichert und als CSV an Partner-Organisationen
pusht.

## Einsatz

```bash
cd etl
bun install
HCOS_API_URL=http://localhost:3000 \
ETL_TOKEN=<jwt> \
ETL_PARTNER_URL=https://partner.example.org/intake \
bun run src/etl.ts
```

## Artefakte

- `archetype-matrix.json` — globale Archetypen-Tabelle (15 Kulturkreise)
- `src/etl.ts` — Extract / Transform / Load
- Output: CSV unter `./out/wishes.csv` (Default)
