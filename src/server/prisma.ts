import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "server-only";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL chưa được cấu hình.");
  }

  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

// A Prisma client cached by the dev server can predate newly generated models.
// Recreate it after HMR when the current generated client exposes a new delegate.
const cachedPrisma = globalForPrisma.prisma;
const hasCurrentModels =
  cachedPrisma !== undefined &&
  "siteSettings" in cachedPrisma &&
  cachedPrisma.siteSettings !== undefined;

export const prisma = hasCurrentModels ? cachedPrisma : createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
