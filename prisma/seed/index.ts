import { loadEnvConfig } from "@next/env";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
import { seedCars } from "./car.seed";
import { seedCategories } from "./category.seed";
import { seedNewsArticles } from "./news.seed";
import { seedSiteSettings } from "./site-settings.seed";

loadEnvConfig(process.cwd());

async function seed() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL chưa được cấu hình.");
  }
  const databaseHost = new URL(connectionString).hostname;
  const isLocalDatabase = ["localhost", "127.0.0.1", "::1"].includes(
    databaseHost,
  );
  if (!isLocalDatabase && process.env.ALLOW_REMOTE_SEED !== "true") {
    throw new Error(
      `Seed trên database từ xa bị khóa (đang trỏ tới ${databaseHost}). Đặt ALLOW_REMOTE_SEED=true để xác nhận rõ; dữ liệu chưa bị thay đổi.`,
    );
  }

  const adapterUrl = new URL(connectionString);
  if (adapterUrl.searchParams.get("sslmode") === "require") {
    adapterUrl.searchParams.set("uselibpqcompat", "true");
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: adapterUrl.toString() }),
  });

  try {
    const before = await prisma.user.count();
    await prisma.$transaction(async (transaction) => {
      await transaction.newsArticle.deleteMany();
      await transaction.carImage.deleteMany();
      await transaction.car.deleteMany();
      await transaction.category.deleteMany();
      await transaction.siteSettings.deleteMany();

      const categoryRows = await seedCategories(transaction);
      await seedCars(transaction, categoryRows);
      await seedNewsArticles(transaction);
      await seedSiteSettings(transaction);
    }, { timeout: 60_000 });
    const after = await prisma.user.count();
    if (before !== after) {
      throw new Error(`Số user thay đổi ngoài dự kiến (${before} → ${after}).`);
    }
    console.info(`Hoàn tất. Đã giữ nguyên ${after} user.`);
  } finally {
    await prisma.$disconnect();
  }
}

seed().catch((error: unknown) => {
  console.error("Không thể chạy seed:", error);
  process.exitCode = 1;
});
