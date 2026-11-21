"use client";

import { notifications } from "@mantine/notifications";

export function showSuccessToast(message: string) {
  notifications.show({
    title: "Thành công",
    message,
    color: "teal",
    autoClose: 3200,
    withBorder: true,
    radius: "md",
  });
}

export function showErrorToast(message: string) {
  notifications.show({
    title: "Không thể thực hiện",
    message,
    color: "red",
    autoClose: 5000,
    withBorder: true,
    radius: "md",
  });
}
