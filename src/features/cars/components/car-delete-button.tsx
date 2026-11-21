"use client";

import { CRUD_SUCCESS_MESSAGES, NETWORK_ERROR_MESSAGE } from "@/lib/constants";
import { showErrorToast, showSuccessToast } from "@/lib/notifications";
import { Alert, Button, Group, Modal, Stack, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function CarDeleteButton({
  carId,
  carName,
}: Readonly<{ carId: number; carName: string }>) {
  const [opened, modal] = useDisclosure(false);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();

  async function handleDelete() {
    setIsDeleting(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/cars/${carId}`, {
        method: "DELETE",
      });
      const result = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;
      if (!response.ok) {
        const message = result?.message ?? "Không thể xóa xe.";
        setError(message);
        showErrorToast(message);
        return;
      }

      showSuccessToast(CRUD_SUCCESS_MESSAGES.delete);
      await queryClient.invalidateQueries({ queryKey: ["admin", "cars"] });
      modal.close();
      router.push("/admin/xe");
      router.refresh();
    } catch {
      setError(NETWORK_ERROR_MESSAGE);
      showErrorToast(NETWORK_ERROR_MESSAGE);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <Button
        color="red"
        variant="light"
        onClick={() => {
          setError(null);
          modal.open();
        }}
      >
        Xoá
      </Button>
      <Modal
        opened={opened}
        onClose={() => {
          if (!isDeleting) modal.close();
        }}
        title="Xoá xe?"
        centered
        radius="lg"
      >
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            Bạn có chắc chắn muốn xoá “{carName}” không?
          </Text>
          {error && (
            <Alert color="red" title="Không thể xoá xe">
              {error}
            </Alert>
          )}
          <Group justify="flex-end">
            <Button
              variant="default"
              onClick={modal.close}
              disabled={isDeleting}
            >
              Hủy
            </Button>
            <Button color="red" onClick={handleDelete} loading={isDeleting}>
              Xoá
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
