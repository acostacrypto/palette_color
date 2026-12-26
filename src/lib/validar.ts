import { normalizarHex } from "./color/convertir";

export async function cuerpo(req: Request): Promise<Record<string, unknown>> {
  // Exigir JSON obliga a los navegadores a hacer preflight en peticiones de otro origen.
  if (!req.headers.get("content-type")?.includes("application/json")) return {};
  const json: unknown = await req.json().catch(() => null);
  return json && typeof json === "object" ? (json as Record<string, unknown>) : {};
}

export function credenciales(c: Record<string, unknown>) {
  const email = typeof c.email === "string" ? c.email.trim().toLowerCase() : "";
  const password = typeof c.password === "string" ? c.password : "";
  return { email, password };
}

export function nombrePaleta(v: unknown): string | null {
  const nombre = typeof v === "string" ? v.trim() : "";
  return nombre && nombre.length <= 60 ? nombre : null;
}

export function coloresPaleta(v: unknown): string[] | null {
  if (!Array.isArray(v) || v.length !== 5) return null;
  const hex = v.map((x) => (typeof x === "string" ? normalizarHex(x) : null));
  return hex.every(Boolean) ? (hex as string[]) : null;
}

export const fallo = (error: string, status = 400) => Response.json({ error }, { status });
