import { NewsFormSkeleton } from "@/features/news/components/news-form-skeleton";
import { Skeleton, Stack } from "@mantine/core";

export default function CreateNewsArticleLoading() {
  return (
    <Stack gap="lg" role="status" aria-label="Đang tải biểu mẫu">
      <Skeleton height={18} width={220} />
      <Skeleton height={34} width={220} />
      <NewsFormSkeleton />
    </Stack>
  );
}
