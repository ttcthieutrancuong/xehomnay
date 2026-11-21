"use client";

import { SiteBannerUploader } from "@/features/site-settings/components/site-banner-uploader";
import type { SiteSettingsInput } from "@/features/site-settings/schemas/site-settings.schema";
import { showErrorToast, showSuccessToast } from "@/lib/notifications";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Divider,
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

const fieldGroups: Array<{
  title: string;
  description: string;
  fields: Array<{ name: keyof SiteSettingsInput; label: string }>;
}> = [
  {
    title: "Thông tin liên hệ",
    description: "Các kênh khách hàng dùng để hỏi lịch trình và báo giá.",
    fields: [
      { name: "phonePrimary", label: "Số điện thoại chính" },
      { name: "phoneSecondary", label: "Số điện thoại phụ" },
      { name: "zaloUrl", label: "Đường dẫn Zalo" },
      { name: "email", label: "Email" },
    ],
  },
  {
    title: "Địa chỉ",
    description: "Địa chỉ trụ sở và chi nhánh hiển thị trên website.",
    fields: [
      { name: "addressPrimary", label: "Địa chỉ trụ sở" },
      { name: "addressBranch", label: "Địa chỉ chi nhánh" },
    ],
  },
  {
    title: "Mạng xã hội",
    description: "Đường dẫn đến các kênh chính thức của Today Travel.",
    fields: [
      { name: "facebookUrl", label: "Facebook" },
      { name: "youtubeUrl", label: "YouTube" },
      { name: "xUrl", label: "X" },
      { name: "linkedinUrl", label: "LinkedIn" },
    ],
  },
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
          <Stack gap="xl">
            {fieldGroups.map((fieldGroup, index) => (
              <Stack gap="md" key={fieldGroup.title}>
                {index > 0 && <Divider color="gray.2" />}
                <Stack gap={4}>
                  <Title order={3} size="h5">
                    {fieldGroup.title}
                  </Title>
                  <Text size="sm" c="dimmed">
                    {fieldGroup.description}
                  </Text>
                </Stack>
                <Grid>
                  {fieldGroup.fields.map(({ name, label }) => (
                    <GridCol
                      key={name}
                      span={{
                        base: 12,
                        md: name.includes("address") ? 12 : 6,
                      }}
                    >
                      <TextInput
                        label={label}
                        {...form.register(name)}
                        error={form.formState.errors[name]?.message}
                        disabled={!isDatabaseReady}
                      />
                    </GridCol>
                  ))}
                </Grid>
              </Stack>
            ))}
            <Divider color="gray.2" />
            <Stack>
              <Controller
                control={form.control}
                name="bannerUrl"
                render={({ field }) => (
                  <Stack gap="md">
                    <Stack gap={4}>
                      <Title order={3} size="h5">
                        Banner trang chủ
                      </Title>
                      <Text size="sm" c="dimmed">
                        Chọn ảnh ngang rõ chủ thể; ảnh được dùng làm nền hero
                        trang chủ.
                      </Text>
                    </Stack>
                    <SiteBannerUploader
                      value={field.value}
                      onChange={field.onChange}
                      disabled={!isDatabaseReady}
                    />
                    {form.formState.errors.bannerUrl?.message && (
                      <Text size="xs" c="red">
                        {form.formState.errors.bannerUrl.message}
                      </Text>
                    )}
                  </Stack>
                )}
              />
            </Stack>
          </Stack>
          <Group justify="flex-end" wrap="wrap">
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
          <Group justify="flex-end" wrap="wrap">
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
