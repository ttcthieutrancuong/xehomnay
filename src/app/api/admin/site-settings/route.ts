import { requireAdminApi } from "@/features/auth/server/require-admin-api";
import { siteSettingsSchema } from "@/features/site-settings/schemas/site-settings.schema";
import { isSiteSettingsTableMissing } from "@/features/site-settings/server/get-site-settings";
import { prisma } from "@/server/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const authError = await requireAdminApi();
  if (authError) return authError;
  try {
    const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
    return NextResponse.json({ settings });
  } catch (error) {
    if (isSiteSettingsTableMissing(error)) {
      return NextResponse.json(
        { message: "Database chưa được cập nhật migration cài đặt website." },
        { status: 503 },
      );
    }
    throw error;
  }
}

export async function PATCH(request: Request) {
  const authError = await requireAdminApi();
  if (authError) return authError;
  const parsed = siteSettingsSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json(
      {
        message:
          parsed.error.issues[0]?.message ?? "Thông tin cài đặt không hợp lệ.",
      },
      { status: 400 },
    );
  }
  try {
    const settings = await prisma.siteSettings.upsert({
      where: { id: 1 },
      create: {
        id: 1,
        ...parsed.data,
        phoneSecondary: parsed.data.phoneSecondary || null,
        addressBranch: parsed.data.addressBranch || null,
        facebookUrl: parsed.data.facebookUrl || null,
        youtubeUrl: parsed.data.youtubeUrl || null,
        xUrl: parsed.data.xUrl || null,
        linkedinUrl: parsed.data.linkedinUrl || null,
        bannerUrl: parsed.data.bannerUrl || null,
      },
      update: {
        ...parsed.data,
        phoneSecondary: parsed.data.phoneSecondary || null,
        addressBranch: parsed.data.addressBranch || null,
        facebookUrl: parsed.data.facebookUrl || null,
        youtubeUrl: parsed.data.youtubeUrl || null,
        xUrl: parsed.data.xUrl || null,
        linkedinUrl: parsed.data.linkedinUrl || null,
        bannerUrl: parsed.data.bannerUrl || null,
      },
    });
    return NextResponse.json({
      message: "Cập nhật cài đặt thành công.",
      settings,
    });
  } catch (error) {
    if (isSiteSettingsTableMissing(error)) {
      return NextResponse.json(
        { message: "Database chưa được cập nhật migration cài đặt website." },
        { status: 503 },
      );
    }
    throw error;
  }
}
