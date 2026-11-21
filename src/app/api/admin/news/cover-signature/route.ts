import { requireAdminApi } from "@/features/auth/server/require-admin-api";
import { createManagedImageUploadSignature } from "@/server/cloudinary";
import { NextResponse } from "next/server";

export async function POST() {
  const authError = await requireAdminApi();
  if (authError) return authError;

  try {
    return NextResponse.json(createManagedImageUploadSignature("news"));
  } catch (error) {
    console.error("Không thể tạo chữ ký tải ảnh bài viết:", error);
    return NextResponse.json(
      { message: "Dịch vụ lưu ảnh chưa được cấu hình." },
      { status: 503 },
    );
  }
}
