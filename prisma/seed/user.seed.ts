import { hashPassword } from "../../src/features/auth/services/credentials";
import type { PrismaClient } from "../../src/generated/prisma/client";

export async function seedUser(prisma: PrismaClient) {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword || adminPassword.length < 10) {
    throw new Error(
      "Cần cấu hình ADMIN_EMAIL và ADMIN_PASSWORD (ít nhất 10 ký tự) trước khi seed.",
    );
  }

  const passwordHash = await hashPassword(adminPassword);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    create: {
      name: "Quản trị viên",
      email: adminEmail,
      passwordHash,
      role: "ADMIN",
    },
    update: {
      name: "Quản trị viên",
      passwordHash,
      role: "ADMIN",
      deletedAt: null,
    },
    select: { id: true, email: true },
  });

  console.info(
    `Đã tạo/cập nhật tài khoản ADMIN: ${admin.email} (id ${admin.id}).`,
  );
}
