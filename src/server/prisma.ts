import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "server-only";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaAdapterConnectionString?: string;
};

function getPrismaAdapterConnectionString() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL chưa được cấu hình.");
  }

  const adapterUrl = new URL(connectionString);
  if (adapterUrl.searchParams.get("sslmode") === "require") {
    adapterUrl.searchParams.set("uselibpqcompat", "true");
  }

  return adapterUrl.toString();
}

function createPrismaClient(connectionString: string) {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString, max: 1 }),
  });
}

// A Prisma client cached by the dev server can predate newly generated models.
// Recreate it after HMR when models or connection configuration have changed.
const adapterConnectionString = getPrismaAdapterConnectionString();
const cachedPrisma = globalForPrisma.prisma;
const hasCurrentModels =
  cachedPrisma !== undefined &&
  "siteSettings" in cachedPrisma &&
  cachedPrisma.siteSettings !== undefined;
const hasCurrentConnection =
  globalForPrisma.prismaAdapterConnectionString === adapterConnectionString;

export const prisma =
  hasCurrentModels && hasCurrentConnection
    ? cachedPrisma
    : createPrismaClient(adapterConnectionString);

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
  globalForPrisma.prismaAdapterConnectionString = adapterConnectionString;
}
