import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function resolveDatabaseUrl(): string {
  const configured = process.env.DATABASE_URL?.trim();
  // Always honor remote libSQL / Turso / HTTP URLs as-is
  if (configured && !configured.startsWith("file:")) {
    return configured;
  }

  // On Vercel serverless functions, copy the bundled seed DB into writable /tmp on cold start
  if (process.env.VERCEL === "1") {
    const tmpDb = "/tmp/pro1.db";
    if (!fs.existsSync(tmpDb)) {
      const bundledSeed = path.join(process.cwd(), "prisma", "seed.db");
      if (fs.existsSync(bundledSeed)) {
        fs.copyFileSync(bundledSeed, tmpDb);
      }
    }
    return `file:${tmpDb}`;
  }

  return configured || "file:./dev.db";
}

function createClient() {
  const adapter = new PrismaLibSql({
    url: resolveDatabaseUrl(),
    authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
  });
  return new PrismaClient({ adapter });
}

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
