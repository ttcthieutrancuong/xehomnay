import { requireAdminApi } from "@/features/auth/server/require-admin-api";
import {
  destroyCarImages,
  isManagedCarImage,
} from "@/features/cars/server/cloudinary";
import { prisma } from "@/server/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const requestSchema = z.object({
  publicIds: z.array(z.string().max(255)).min(1).max(20),
});

export async function POST(request: Request) {
  const authError = await requireAdminApi();
  if (authError) return authError;

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !parsed.data.publicIds.every(isManagedCarImage)) {
    return NextResponse.json({ message: "Danh sách ảnh không hợp lệ." }, { status: 400 });
  }

  const publicIds = [...new Set(parsed.data.publicIds)];
  const referencedImages = await prisma.carImage.findMany({
    where: { publicId: { in: publicIds } },
    select: { publicId: true },
  });
  const referenced = new Set(
    referencedImages.flatMap((image) => (image.publicId ? [image.publicId] : [])),
  );
  const orphanedPublicIds = publicIds.filter((publicId) => !referenced.has(publicId));

  try {
    const results = await destroyCarImages(orphanedPublicIds);
    return NextResponse.json({ results: results ?? [] });
  } catch (error) {
    console.error("Không thể dọn ảnh Cloudinary chưa liên kết:", error);
    return NextResponse.json({ message: "Không thể dọn ảnh tạm thời." }, { status: 502 });
  }
}
