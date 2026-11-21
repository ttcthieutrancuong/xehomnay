import { AdminPageBreadcrumb } from "@/components/admin/admin-page-breadcrumb";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { SiteSettingsForm } from "@/features/site-settings/components/site-settings-form";
import type { SiteSettingsInput } from "@/features/site-settings/schemas/site-settings.schema";
import {
  getSiteSettings,
  isSiteSettingsTableMissing,
} from "@/features/site-settings/server/get-site-settings";
import { prisma } from "@/server/prisma";
import { Alert, Stack } from "@mantine/core";

export const metadata = { title: "Cài đặt website" };

export default async function SiteSettingsPage() {
  const settings = await getSiteSettings();
  const initialValues: SiteSettingsInput = settings;
  let isDatabaseReady = true;
  try {
    await prisma.siteSettings.findUnique({
      where: { id: 1 },
      select: { id: true },
    });
  } catch (error) {
    if (!isSiteSettingsTableMissing(error)) throw error;
    isDatabaseReady = false;
  }
  return (
    <Stack gap="lg">
      <AdminPageBreadcrumb
        backHref="/admin"
        items={[{ label: "Cài đặt website" }]}
      />
      <AdminPageHeader
        title="Cài đặt website"
        description="Cập nhật thông tin liên hệ, mạng xã hội và banner."
      />
      {!isDatabaseReady && (
        <Alert color="orange" title="Cần cập nhật database">
          Đang hiển thị thông tin mặc định. Chạy migration mới để lưu và quản lý
          cài đặt website.
        </Alert>
      )}
      <SiteSettingsForm
        initialValues={initialValues}
        isDatabaseReady={isDatabaseReady}
      />
    </Stack>
  );
}
