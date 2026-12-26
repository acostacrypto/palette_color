import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./db";

const COOKIE = "matiz_sesion";
const DURACION = 1000 * 60 * 60 * 24 * 30;
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function crearSesion(userId: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + DURACION);
  await db.session.create({ data: { id: hash(token), userId, expiresAt } });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    // En local se sirve por HTTP; detrás de HTTPS hay que activar COOKIE_SEGURA.
    secure: process.env.COOKIE_SEGURA === "1",
    path: "/",
    expires: expiresAt,
  });
}

export async function usuarioActual() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const sesion = await db.session.findUnique({
    where: { id: hash(token) },
    include: { user: { select: { id: true, email: true } } },
  });
  return sesion && sesion.expiresAt > new Date() ? sesion.user : null;
}

export async function cerrarSesion() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { id: hash(token) } });
  jar.delete(COOKIE);
}
