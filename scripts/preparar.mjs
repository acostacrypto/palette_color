// Se ejecuta antes de `npm run dev`: deja la base de datos lista. Es idempotente.
import { execSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";

if (!existsSync(".env")) {
  writeFileSync(".env", 'DATABASE_URL="file:./prisma/matiz.db"\n');
}

const run = (cmd) => execSync(cmd, { stdio: "inherit" });
run("npx prisma generate");
run("npx prisma migrate deploy");
run("npx prisma db seed");
