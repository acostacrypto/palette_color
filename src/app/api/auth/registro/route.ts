import bcrypt from "bcryptjs";
import { crearSesion } from "@/lib/auth";
import { db } from "@/lib/db";
import { credenciales, cuerpo, fallo } from "@/lib/validar";

export async function POST(req: Request) {
  const { email, password } = credenciales(await cuerpo(req));
  if (!/^\S+@\S+\.\S+$/.test(email)) return fallo("Escribe un email válido.");
  // bcrypt solo tiene en cuenta los primeros 72 bytes.
  if (password.length < 8 || Buffer.byteLength(password) > 72)
    return fallo("La contraseña debe tener entre 8 y 72 caracteres.");
  if (await db.user.findUnique({ where: { email } })) return fallo("Ya existe una cuenta con ese email.", 409);

  const user = await db.user.create({ data: { email, passwordHash: await bcrypt.hash(password, 10) } });
  await crearSesion(user.id);
  return Response.json({ email: user.email }, { status: 201 });
}
