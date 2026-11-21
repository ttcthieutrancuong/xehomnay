"use client";

import { showErrorToast, showSuccessToast } from "@/lib/notifications";
import { Button, Group, Modal, Stack, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function NewsArticleDeleteButton({
  articleId,
}: Readonly<{ articleId: number }>) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [opened, modal] = useDisclosure(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/admin/news/${articleId}`, {
        method: "DELETE",
      });
      const result = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;
      if (!response.ok)
        throw new Error(result?.message ?? "Không thể xóa bài viết.");
      showSuccessToast("Đã xóa bài viết.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "news"] });
      router.push("/admin/tin-tuc");
      router.refresh();
    } catch (error) {
      showErrorToast(
        error instanceof Error ? error.message : "Không thể xóa bài viết.",
      );
    } finally {
      setIsDeleting(false);
      modal.close();
    }
  }

  return (
    <>
      <Button color="red" variant="light" onClick={modal.open}>
        Xóa
      </Button>
      <Modal
        opened={opened}
        onClose={() => {
          if (!isDeleting) modal.close();
        }}
        title="Xác nhận xóa"
        centered
        radius="lg"
      >
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            Bạn có muốn xóa bài viết này không?
          </Text>
          <Group justify="flex-end">
            <Button
              variant="default"
              onClick={modal.close}
              disabled={isDeleting}
            >
              Quay lại
            </Button>
            <Button color="red" onClick={handleDelete} loading={isDeleting}>
              Xóa
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
