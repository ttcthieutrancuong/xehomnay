"use client";

import { SiteBannerUploader } from "@/features/site-settings/components/site-banner-uploader";
import type { SiteSettingsInput } from "@/features/site-settings/schemas/site-settings.schema";
import { showErrorToast, showSuccessToast } from "@/lib/notifications";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Grid,
  GridCol,
  Group,
  Modal,
  Paper,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { siteSettingsSchema } from "../schemas/site-settings.schema";

const fields: Array<{
  name: keyof SiteSettingsInput;
  label: string;
  placeholder?: string;
}> = [
  { name: "phonePrimary", label: "Số điện thoại chính" },
  { name: "phoneSecondary", label: "Số điện thoại phụ" },
  { name: "zaloUrl", label: "Đường dẫn Zalo" },
  { name: "email", label: "Email" },
  { name: "addressPrimary", label: "Địa chỉ trụ sở" },
  { name: "addressBranch", label: "Địa chỉ chi nhánh" },
  { name: "facebookUrl", label: "Facebook" },
  { name: "youtubeUrl", label: "YouTube" },
  { name: "xUrl", label: "X" },
  { name: "linkedinUrl", label: "LinkedIn" },
  { name: "bannerUrl", label: "Ảnh banner (URL hoặc đường dẫn nội bộ)" },
];

export function SiteSettingsForm({
  initialValues,
  isDatabaseReady = true,
}: Readonly<{
  initialValues: SiteSettingsInput;
  isDatabaseReady?: boolean;
}>) {
  const form = useForm<SiteSettingsInput>({
    resolver: zodResolver(siteSettingsSchema),
    defaultValues: initialValues,
  });
  const [isConfirmOpen, confirm] = useDisclosure(false);
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  async function handleSave() {
    setIsSaving(true);
    try {
      const response = await fetch("/api/admin/site-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form.getValues()),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(result?.message ?? "Không thể lưu cài đặt.");
      showSuccessToast("Đã cập nhật cài đặt website.");
      confirm.close();
      router.refresh();
    } catch (error) {
      showErrorToast(
        error instanceof Error ? error.message : "Không thể lưu cài đặt.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <Paper
        component="form"
        withBorder
        radius="lg"
        className="admin-entity-panel"
        onSubmit={form.handleSubmit(() => confirm.open())}
      >
        <Stack gap="xl">
          <Stack gap={4}>
            <Title order={2} size="h3">
              Thông tin website
            </Title>
            <Text size="sm" c="dimmed">
              Các thay đổi sẽ được dùng thống nhất trên website.
            </Text>
          </Stack>
          <Grid gap="lg">
            {fields
              .filter(({ name }) => name !== "bannerUrl")
              .map(({ name, label }) => (
                <GridCol
                  key={name}
                  span={{ base: 12, md: name.includes("address") ? 12 : 6 }}
                >
                  <TextInput
                    label={label}
                    {...form.register(name)}
                    error={form.formState.errors[name]?.message}
                    disabled={!isDatabaseReady}
                  />
                </GridCol>
              ))}
            <GridCol span={12}>
              <Controller
                control={form.control}
                name="bannerUrl"
                render={({ field }) => (
                  <Stack gap="xs">
                    <Text size="sm" fw={500}>
                      Banner trang chủ
                    </Text>
                    <SiteBannerUploader
                      value={field.value}
                      onChange={field.onChange}
                      disabled={!isDatabaseReady}
                    />
                    <Text size="xs" c="dimmed">
                      Preview được thu gọn để dễ quản lý; ảnh trên website vẫn
                      hiển thị theo kích thước banner.
                    </Text>
                    {form.formState.errors.bannerUrl?.message && (
                      <Text size="xs" c="red">
                        {form.formState.errors.bannerUrl.message}
                      </Text>
                    )}
                  </Stack>
                )}
              />
            </GridCol>
          </Grid>
          <Group justify="flex-end">
            <Button type="submit" disabled={!isDatabaseReady}>
              Lưu thay đổi
            </Button>
          </Group>
        </Stack>
      </Paper>
      <Modal
        opened={isConfirmOpen}
        onClose={confirm.close}
        title="Cập nhật cài đặt"
        centered
        radius="lg"
      >
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            Bạn có muốn lưu các thay đổi không?
          </Text>
          <Group justify="flex-end">
            <Button variant="default" onClick={confirm.close}>
              Quay lại
            </Button>
            <Button onClick={handleSave} loading={isSaving}>
              Cập nhật
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
