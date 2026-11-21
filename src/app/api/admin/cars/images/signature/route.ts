import { requireAdminApi } from "@/features/auth/server/require-admin-api";
import { createCarImageUploadSignatures } from "@/features/cars/server/cloudinary";
import { NextResponse } from "next/server";
import { z } from "zod";

const requestSchema = z.object({ count: z.number().int().min(1).max(20) });

export async function POST(request: Request) {
  const authError = await requireAdminApi();
  if (authError) return authError;

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Số lượng ảnh không hợp lệ." }, { status: 400 });
  }

  try {
    return NextResponse.json(createCarImageUploadSignatures(parsed.data.count));
  } catch (error) {
    console.error("Không thể tạo chữ ký tải ảnh Cloudinary:", error);
    return NextResponse.json(
      { message: "Dịch vụ lưu ảnh chưa được cấu hình." },
      { status: 503 },
    );
  }
}
