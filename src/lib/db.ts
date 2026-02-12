import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db =
  globalForPrisma.prisma ??
  (() => {
    if (process.env.DATABASE_URL?.startsWith("postgres") || process.env.DATABASE_URL?.startsWith("postgresql")) {
      return new PrismaClient({ log: ["query"] });
    }

    // SQLite adapter for local dev (Prisma 7 Factory)
    const adapter = new PrismaBetterSqlite3({
      url: process.env.DATABASE_URL || "file:dev.db"
    });
    return new PrismaClient({
      adapter,
      log: ["query"],
    });
  })();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
