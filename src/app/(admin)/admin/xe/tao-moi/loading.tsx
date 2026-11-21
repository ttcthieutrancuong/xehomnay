import { AdminFormSkeleton } from "@/components/admin/admin-skeletons";
import { Skeleton, Stack } from "@mantine/core";

export default function CreateCarLoading() {
  return (
    <Stack gap="lg" role="status" aria-label="Đang tải biểu mẫu xe">
      <Skeleton height={36} width={170} radius="md" />
      <Skeleton height={28} width={210} />
      <AdminFormSkeleton />
    </Stack>
  );
}
