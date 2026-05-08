// ============================================================
// HCOS BUN — Wish Portal // AETHER_MANIFEST_INTERFACE
// ============================================================

export interface Wish {
  id: string;
  user_id: string;
  wish_text: string;
  geolocation: string;
  culture_protection: string;
  status: "pending" | "in_progress" | "fulfilled";
  created_at: string;
}

const wishes = new Map<string, Wish>();

const PROTECTION_MAP: Record<string, string> = {
  EU_DE: "valhalla_guard",
  AS_CN: "dragon_ancestor_node",
  AF_KE: "ubuntu_factor",
  NA_US: "liberty_cipher",
  SA_BR: "amazonia_spirit",
  OC_AU: "aboriginal_ancestor_node",
};

function mapProtection(geo: string): string {
  return PROTECTION_MAP[geo] ?? "universal_angel_cipher";
}

export async function handleWishSubmit(
  req: Request,
  headers: Record<string, string>,
): Promise<Response> {
  const body = (await req.json()) as Partial<Wish>;
  if (!body.wish_text || !body.user_id) {
    return Response.json(
      { error: "wish_text + user_id erforderlich" },
      { status: 400, headers },
    );
  }
  const id = `wish_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const wish: Wish = {
    id,
    user_id: body.user_id,
    wish_text: body.wish_text,
    geolocation: body.geolocation ?? "EU_DE",
    culture_protection: mapProtection(body.geolocation ?? "EU_DE"),
    status: "pending",
    created_at: new Date().toISOString(),
  };
  wishes.set(id, wish);
  return Response.json({ wish }, { headers });
}

export async function handleWishList(
  _req: Request,
  headers: Record<string, string>,
): Promise<Response> {
  return Response.json(
    { wishes: Array.from(wishes.values()) },
    { headers },
  );
}
