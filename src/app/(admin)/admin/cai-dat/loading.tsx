import { AdminFormSkeleton } from "@/components/admin/admin-skeletons";
import { Skeleton, Stack } from "@mantine/core";

export default function SiteSettingsLoading() {
  return (
    <Stack gap="lg" role="status" aria-label="Đang tải cài đặt website">
      <Skeleton height={14} width={220} />
      <Skeleton height={34} width={240} />
      <AdminFormSkeleton />
    </Stack>
  );
}
