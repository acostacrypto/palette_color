import bcrypt from "bcryptjs";
import { crearSesion } from "@/lib/auth";
import { db } from "@/lib/db";
import { credenciales, cuerpo, fallo } from "@/lib/validar";

export async function POST(req: Request) {
  const { email, password } = credenciales(await cuerpo(req));
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    return fallo("Email o contraseña incorrectos.", 401);
  await crearSesion(user.id);
  return Response.json({ email: user.email });
}
