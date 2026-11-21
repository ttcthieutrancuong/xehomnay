"use client";

import { Alert, Box, Button, Group, Image, Stack, Text } from "@mantine/core";
import { Dropzone } from "@mantine/dropzone";
import {
  IconPhoto,
  IconPhotoPlus,
  IconTrash,
  IconUpload,
  IconX,
} from "@tabler/icons-react";
import { useState } from "react";

const maxFileSize = 8 * 1024 * 1024;
const acceptedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

type ArticleCoverValue = Readonly<{ url: string; publicId: string | null }>;
type UploadSignature = Readonly<{
  publicId: string;
  signature: string;
  timestamp: number;
}>;

type ArticleCoverUploaderProps = Readonly<{
  value: ArticleCoverValue | null;
  alt: string;
  onChange: (value: ArticleCoverValue | null) => void;
  onUploadingChange: (isUploading: boolean) => void;
}>;

export function ArticleCoverUploader({
  value,
  alt,
  onChange,
  onUploadingChange,
}: ArticleCoverUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDrop(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError(null);
    setIsUploading(true);
    onUploadingChange(true);
    try {
      const signatureResponse = await fetch("/api/admin/news/cover-signature", {
        method: "POST",
      });
      const configuration = (await signatureResponse.json()) as {
        apiKey?: string;
        cloudName?: string;
        upload?: UploadSignature;
        message?: string;
      };
      if (
        !signatureResponse.ok ||
        !configuration.apiKey ||
        !configuration.cloudName ||
        !configuration.upload
      ) {
        throw new Error(configuration.message ?? "Không thể bắt đầu tải ảnh.");
      }

      const payload = new FormData();
      payload.append("file", file);
      payload.append("api_key", configuration.apiKey);
      payload.append("timestamp", String(configuration.upload.timestamp));
      payload.append("public_id", configuration.upload.publicId);
      payload.append("signature", configuration.upload.signature);
      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${configuration.cloudName}/image/upload`,
        { method: "POST", body: payload },
      );
      const result = (await uploadResponse.json()) as {
        secure_url?: string;
        public_id?: string;
        error?: { message?: string };
      };
      if (!uploadResponse.ok || !result.secure_url || !result.public_id) {
        throw new Error(result.error?.message ?? "Không thể tải ảnh bìa lên.");
      }
      onChange({ url: result.secure_url, publicId: result.public_id });
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Không thể tải ảnh bìa lên.",
      );
    } finally {
      setIsUploading(false);
      onUploadingChange(false);
    }
  }

  return (
    <Stack gap="sm">
      {value ? (
        <Stack gap="xs">
          <Box
            pos="relative"
            h={220}
            style={{
              overflow: "hidden",
              borderRadius: "var(--mantine-radius-md)",
            }}
          >
            <Image
              src={value.url}
              alt={alt || "Ảnh bìa bài viết"}
              h={220}
              fit="cover"
            />
            <Button
              size="xs"
              color="dark"
              variant="filled"
              leftSection={<IconTrash size={14} />}
              pos="absolute"
              top={10}
              right={10}
              onClick={() => onChange(null)}
              disabled={isUploading}
            >
              Gỡ ảnh
            </Button>
          </Box>
          <Dropzone
            onDrop={handleDrop}
            onReject={() =>
              setError(
                "Chọn ảnh JPG, PNG, WebP hoặc AVIF, dung lượng tối đa 8 MB.",
              )
            }
            accept={acceptedMimeTypes}
            maxSize={maxFileSize}
            maxFiles={1}
            multiple={false}
            loading={isUploading}
            disabled={isUploading}
            radius="md"
            p="xs"
          >
            <Group
              justify="center"
              mih={44}
              gap="xs"
              style={{ pointerEvents: "none" }}
            >
              <Dropzone.Accept>
                <IconUpload size={16} />
              </Dropzone.Accept>
              <Dropzone.Reject>
                <IconX size={16} />
              </Dropzone.Reject>
              <Dropzone.Idle>
                <IconPhotoPlus size={16} />
              </Dropzone.Idle>
              <Text size="xs" fw={550}>
                {isUploading
                  ? "Đang thay ảnh..."
                  : "Thả ảnh mới vào đây hoặc bấm để thay"}
              </Text>
            </Group>
          </Dropzone>
        </Stack>
      ) : (
        <Dropzone
          onDrop={handleDrop}
          onReject={() =>
            setError(
              "Chọn ảnh JPG, PNG, WebP hoặc AVIF, dung lượng tối đa 8 MB.",
            )
          }
          accept={acceptedMimeTypes}
          maxSize={maxFileSize}
          maxFiles={1}
          multiple={false}
          loading={isUploading}
          disabled={isUploading}
          radius="md"
          p="md"
          aria-label="Tải ảnh bìa bài viết"
        >
          <Group
            justify="center"
            align="center"
            mih={150}
            gap="md"
            style={{ pointerEvents: "none" }}
          >
            <Dropzone.Accept>
              <IconUpload size={24} />
            </Dropzone.Accept>
            <Dropzone.Reject>
              <IconX size={24} />
            </Dropzone.Reject>
            <Dropzone.Idle>
              <IconPhotoPlus size={24} color="var(--mantine-color-blue-6)" />
            </Dropzone.Idle>
            <Stack gap={3}>
              <Text size="sm" fw={600}>
                {isUploading
                  ? "Đang tải ảnh lên..."
                  : "Kéo ảnh vào đây hoặc bấm để chọn"}
              </Text>
              <Text size="xs" c="dimmed">
                JPG, PNG, WebP, AVIF · Tối đa 8 MB
              </Text>
            </Stack>
          </Group>
        </Dropzone>
      )}
      {error && (
        <Alert color="red" icon={<IconPhoto size={16} />}>
          {error}
        </Alert>
      )}
    </Stack>
  );
}
