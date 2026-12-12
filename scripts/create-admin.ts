import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

// Usage: npm run admin:create -- admin@example.com "a-strong-password"
async function main() {
  const [emailArg, passwordArg] = process.argv.slice(2);
  const email = (emailArg || process.env.ADMIN_EMAIL || "").toLowerCase();
  const password = passwordArg || process.env.ADMIN_PASSWORD || "";
  if (!email || password.length < 8) {
    console.error('Usage: npm run admin:create -- <email> "<password (min 8 chars)>"');
    process.exit(1);
  }
  const db = new PrismaClient({
    adapter: new PrismaLibSql({ url: process.env.DATABASE_URL ?? "file:./dev.db", authToken: process.env.DATABASE_AUTH_TOKEN || undefined }),
  });
  const passwordHash = await bcrypt.hash(password, 12);
  await db.user.upsert({
    where: { email },
    update: { role: "ADMIN", passwordHash },
    create: { email, role: "ADMIN", passwordHash, name: "Admin" },
  });
  console.log(`Admin user ready: ${email}`);
  await db.$disconnect();
}

main();
