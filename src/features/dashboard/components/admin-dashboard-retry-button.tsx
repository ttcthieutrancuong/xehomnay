"use client";

import { Button } from "@mantine/core";
import { IconRefresh } from "@tabler/icons-react";
import { useRouter } from "next/navigation";

export function AdminDashboardRetryButton() {
  const router = useRouter();

  return (
    <Button
      size="sm"
      variant="light"
      leftSection={<IconRefresh size={16} />}
      onClick={() => router.refresh()}
    >
      Thử lại
    </Button>
  );
}
