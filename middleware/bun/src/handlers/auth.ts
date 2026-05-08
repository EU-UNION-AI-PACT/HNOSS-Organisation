// ============================================================
// HCOS BUN — Auth // TOKEN_FORGE
// ============================================================

import { SignJWT } from "jose";
import { JWT_SECRET } from "../config.ts";
import { checkUserExists } from "../services/kdb.ts";

export async function handleLogin(
  req: Request,
  headers: Record<string, string>,
): Promise<Response> {
  let body: { username?: string; password?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return Response.json(
      { error: "Malformed JSON // Packet Corrupted" },
      { status: 400, headers },
    );
  }

  const { username, password } = body;
  if (!username || !password) {
    return Response.json(
      { error: "Username+Password required // Incomplete Credentials" },
      { status: 400, headers },
    );
  }

  const exists = await checkUserExists(username);
  if (!exists) {
    return Response.json(
      { error: "Ungültige Credentials // Access Denied" },
      { status: 401, headers },
    );
  }

  const token = await new SignJWT({ sub: username })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(JWT_SECRET);

  return Response.json({ token }, { headers });
}
