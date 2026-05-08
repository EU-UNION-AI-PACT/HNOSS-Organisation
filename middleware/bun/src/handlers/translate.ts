// ============================================================
// HCOS BUN — Translate // CYBER_LINGUA_BRIDGE
// ============================================================

import { REGION_LANGUAGE_MAP, translate } from "../services/translation.ts";

export async function handleTranslate(
  req: Request,
  headers: Record<string, string>,
): Promise<Response> {
  const body = (await req.json()) as {
    text?: string;
    region?: string;
    to?: string;
    from?: string;
  };

  if (!body.text) {
    return Response.json(
      { error: "text erforderlich // Empty Packet" },
      { status: 400, headers },
    );
  }

  const targetLang =
    body.to ?? (body.region ? REGION_LANGUAGE_MAP[body.region] : undefined) ?? "en";

  const translated = await translate(body.text, {
    to: targetLang,
    from: body.from,
  });

  return Response.json(
    {
      original: body.text,
      translated,
      target_lang: targetLang,
      source_region: body.region ?? null,
    },
    { headers },
  );
}
