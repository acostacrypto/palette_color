import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

const global_ = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  global_.prisma ??
  new PrismaClient({
    adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./prisma/matiz.db" }),
  });

if (process.env.NODE_ENV !== "production") global_.prisma = db;
