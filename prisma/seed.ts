import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./prisma/matiz.db" }),
});

const paletas = [
  { id: "demo-atardecer", name: "Atardecer en Lisboa", colors: ["#c2410c", "#7c3a5a", "#f2a93b", "#2f6f8f", "#e8765c"] },
  { id: "demo-bosque", name: "Bosque de niebla", colors: ["#2f6b4f", "#46707a", "#c9a227", "#8a9a5b", "#5b4b73"] },
];

async function main() {
  const email = "diseno@matiz.test";
  const user = await db.user.upsert({
    where: { email },
    update: {},
    create: { email, passwordHash: await bcrypt.hash("diseno1234", 10) },
  });
  for (const p of paletas) {
    await db.palette.upsert({
      where: { id: p.id },
      update: {},
      create: { id: p.id, name: p.name, colors: JSON.stringify(p.colors), userId: user.id },
    });
  }
}

main().finally(() => db.$disconnect());
