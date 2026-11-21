"use client";

import { ArticleCoverUploader } from "@/features/news/components/article-cover-uploader";
import { ArticleRichTextEditor } from "@/features/news/components/article-rich-text-editor";
import {
  newsArticleSchema,
  type NewsArticleInput,
} from "@/features/news/schemas/news-article.schema";
import { CRUD_SUCCESS_MESSAGES, NETWORK_ERROR_MESSAGE } from "@/lib/constants";
import { showErrorToast, showSuccessToast } from "@/lib/notifications";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Button,
  Checkbox,
  Grid,
  GridCol,
  Group,
  Modal,
  Paper,
  Select,
  Stack,
  Text,
  TextInput,
  Textarea,
  Title,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

type NewsArticleFormProps = Readonly<{
  mode: "create" | "edit";
  articleId?: number;
  initialValues?: NewsArticleInput;
}>;

function createSlug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function NewsArticleForm({
  mode,
  articleId,
  initialValues,
}: NewsArticleFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [confirmOpened, confirmModal] = useDisclosure(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [hasEditedSlug, setHasEditedSlug] = useState(
    Boolean(initialValues?.slug),
  );
  const isEdit = mode === "edit";
  const form = useForm<NewsArticleInput>({
    resolver: zodResolver(newsArticleSchema),
    defaultValues: initialValues ?? {
      title: "",
      slug: "",
      excerpt: "",
      seoTitle: "",
      seoDescription: "",
      category: "",
      content: { type: "doc", content: [{ type: "paragraph" }] },
      coverImageUrl: "",
      coverImagePublicId: "",
      coverImageAlt: "",
      status: "DRAFT",
      isFeatured: false,
    },
  });
  const requestedStatus =
    useWatch({ control: form.control, name: "status" }) ?? "DRAFT";
  const isFeatured =
    useWatch({ control: form.control, name: "isFeatured" }) ?? false;
  const currentTitle = useWatch({ control: form.control, name: "title" }) ?? "";

  async function handleConfirmedSubmit() {
    const currentValues = form.getValues();
    const parsed = newsArticleSchema.safeParse({
      ...currentValues,
      coverImageAlt: currentValues.title.trim(),
    });
    if (!parsed.success) {
      await form.trigger();
      confirmModal.close();
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      const response = await fetch(
        isEdit ? `/api/admin/news/${articleId}` : "/api/admin/news",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        },
      );
      const result = (await response.json().catch(() => null)) as {
        message?: string;
        article?: { id: number };
      } | null;
      if (!response.ok)
        throw new Error(result?.message ?? "Không thể lưu bài viết.");
      showSuccessToast(
        isEdit ? CRUD_SUCCESS_MESSAGES.update : CRUD_SUCCESS_MESSAGES.create,
      );
      await queryClient.invalidateQueries({ queryKey: ["admin", "news"] });
      confirmModal.close();
      router.push(`/admin/tin-tuc/${result?.article?.id ?? articleId}`);
      router.refresh();
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : NETWORK_ERROR_MESSAGE;
      setError(message);
      showErrorToast(message);
      confirmModal.close();
    } finally {
      setIsSaving(false);
    }
  }

  const backHref =
    isEdit && articleId ? `/admin/tin-tuc/${articleId}` : "/admin/tin-tuc";
  return (
    <>
      <Paper withBorder radius="lg" className="admin-entity-panel">
        <Stack gap="xl">
          <Stack gap={4}>
            <Title order={2} size="h3">
              Thông tin bài viết
            </Title>
            <Text size="sm" c="dimmed">
              Soạn nội dung, chọn ảnh bìa và thiết lập trạng thái đăng.
            </Text>
          </Stack>
          {error && (
            <Alert color="red" title="Không thể lưu bài viết">
              {error}
            </Alert>
          )}

          <Grid gap="xl">
            <GridCol span={{ base: 12, xl: 8 }}>
              <Stack gap="lg">
                <TextInput
                  label="Tiêu đề"
                  placeholder="Ví dụ: Kinh nghiệm chuẩn bị chuyến đi"
                  maxLength={180}
                  withAsterisk
                  {...form.register("title", {
                    onChange: (event) => {
                      if (!hasEditedSlug)
                        form.setValue(
                          "slug",
                          createSlug(event.currentTarget.value),
                          { shouldValidate: true },
                        );
                    },
                  })}
                  error={form.formState.errors.title?.message}
                />
                <TextInput
                  label="Đường dẫn"
                  description="Được dùng trong đường dẫn bài viết trên website."
                  placeholder="kinh-nghiem-chuan-bi-chuyen-di"
                  maxLength={200}
                  withAsterisk
                  {...form.register("slug", {
                    onChange: () => setHasEditedSlug(true),
                  })}
                  error={form.formState.errors.slug?.message}
                />
                <Textarea
                  label="Mô tả ngắn"
                  description="Hiển thị ở danh sách tin và kết quả tìm kiếm."
                  placeholder="Tóm tắt nội dung bài viết trong một vài câu."
                  minRows={3}
                  maxRows={5}
                  maxLength={320}
                  withAsterisk
                  {...form.register("excerpt")}
                  error={form.formState.errors.excerpt?.message}
                />
                <TextInput
                  label="Chuyên mục"
                  placeholder="Ví dụ: Cẩm nang thuê xe"
                  maxLength={80}
                  withAsterisk
                  {...form.register("category")}
                  error={form.formState.errors.category?.message}
                />
                <Paper withBorder radius="md" p="md">
                  <Stack gap="sm">
                    <Title order={3} size="h5">
                      SEO & chia sẻ
                    </Title>
                    <TextInput
                      label="Tiêu đề SEO"
                      description="Để trống sẽ dùng tiêu đề bài viết."
                      maxLength={180}
                      {...form.register("seoTitle")}
                      error={form.formState.errors.seoTitle?.message}
                    />
                    <Textarea
                      label="Mô tả SEO"
                      description="Để trống sẽ dùng mô tả ngắn."
                      minRows={2}
                      maxLength={320}
                      {...form.register("seoDescription")}
                      error={form.formState.errors.seoDescription?.message}
                    />
                    <Text size="xs" c="dimmed">
                      Ảnh bìa được dùng làm ảnh chia sẻ mạng xã hội.
                    </Text>
                  </Stack>
                </Paper>
                <Controller
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <Stack gap="xs">
                      <Text size="sm" fw={500}>
                        Nội dung bài viết{" "}
                        <Text component="span" c="red">
                          *
                        </Text>
                      </Text>
                      <ArticleRichTextEditor
                        value={field.value}
                        onChange={field.onChange}
                        error={
                          String(
                            form.formState.errors.content?.message ?? "",
                          ) || undefined
                        }
                      />
                    </Stack>
                  )}
                />
              </Stack>
            </GridCol>

            <GridCol span={{ base: 12, xl: 4 }}>
              <Stack gap="lg">
                <Paper withBorder radius="md" p="md">
                  <Stack gap="sm">
                    <Title order={3} size="h5">
                      Ảnh bìa
                    </Title>
                    <Controller
                      control={form.control}
                      name="coverImageUrl"
                      render={({ field: urlField }) => (
                        <Controller
                          control={form.control}
                          name="coverImagePublicId"
                          render={({ field: idField }) => (
                            <ArticleCoverUploader
                              value={
                                urlField.value
                                  ? {
                                      url: urlField.value,
                                      publicId: idField.value || null,
                                    }
                                  : null
                              }
                              alt={currentTitle}
                              onChange={(value) => {
                                urlField.onChange(value?.url ?? "");
                                idField.onChange(value?.publicId ?? "");
                                if (value && !form.getValues("coverImageAlt"))
                                  form.setValue(
                                    "coverImageAlt",
                                    form.getValues("title"),
                                  );
                              }}
                              onUploadingChange={setIsUploading}
                            />
                          )}
                        />
                      )}
                    />
                    {form.formState.errors.coverImageUrl?.message && (
                      <Text size="xs" c="red">
                        {form.formState.errors.coverImageUrl.message}
                      </Text>
                    )}
                  </Stack>
                </Paper>

                <Paper withBorder radius="md" p="md">
                  <Stack gap="md">
                    <Title order={3} size="h5">
                      Xuất bản
                    </Title>
                    <Controller
                      control={form.control}
                      name="status"
                      render={({ field }) => (
                        <Select
                          label="Trạng thái"
                          data={[
                            { value: "DRAFT", label: "Bản nháp" },
                            { value: "PUBLISHED", label: "Đăng bài" },
                            { value: "ARCHIVED", label: "Lưu trữ" },
                          ]}
                          value={field.value}
                          onChange={(value) => field.onChange(value ?? "DRAFT")}
                          allowDeselect={false}
                        />
                      )}
                    />
                    <Checkbox
                      label="Đánh dấu bài viết nổi bật"
                      description="Bài viết có thể được ưu tiên hiển thị trên trang tin."
                      {...form.register("isFeatured")}
                      checked={isFeatured}
                      onChange={(event) =>
                        form.setValue("isFeatured", event.currentTarget.checked)
                      }
                    />
                    <Text size="xs" c="dimmed">
                      {requestedStatus === "PUBLISHED"
                        ? "Bài viết sẽ hiển thị công khai sau khi lưu."
                        : requestedStatus === "ARCHIVED"
                          ? "Bài viết lưu trữ sẽ không hiển thị công khai."
                          : "Bản nháp chỉ hiển thị trong trang quản trị."}
                    </Text>
                  </Stack>
                </Paper>
              </Stack>
            </GridCol>
          </Grid>

          <Group justify="flex-end" mt="sm" wrap="wrap">
            <Button component={Link} href={backHref} variant="default">
              Hủy
            </Button>
            <Button
              onClick={form.handleSubmit(() => {
                setError(null);
                confirmModal.open();
              })}
              loading={isSaving}
              disabled={isUploading}
            >
              {isEdit
                ? "Cập nhật"
                : requestedStatus === "PUBLISHED"
                  ? "Đăng bài"
                  : "Tạo mới"}
            </Button>
          </Group>
        </Stack>
      </Paper>

      <Modal
        opened={confirmOpened}
        onClose={() => {
          if (!isSaving) confirmModal.close();
        }}
        title={
          requestedStatus === "PUBLISHED"
            ? isEdit
              ? "Xác nhận đăng bài"
              : "Xác nhận đăng bài mới"
            : isEdit
              ? "Xác nhận cập nhật"
              : "Xác nhận tạo mới"
        }
        centered
        radius="lg"
      >
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            {requestedStatus === "PUBLISHED"
              ? "Bạn có muốn đăng bài viết này không?"
              : isEdit
                ? "Bạn có muốn cập nhật bài viết này không?"
                : "Bạn có muốn tạo bài viết mới không?"}
          </Text>
          <Group justify="flex-end" wrap="wrap">
            <Button
              variant="default"
              onClick={confirmModal.close}
              disabled={isSaving}
            >
              Quay lại
            </Button>
            <Button onClick={handleConfirmedSubmit} loading={isSaving}>
              {requestedStatus === "PUBLISHED"
                ? "Đăng bài"
                : isEdit
                  ? "Cập nhật"
                  : "Tạo mới"}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
