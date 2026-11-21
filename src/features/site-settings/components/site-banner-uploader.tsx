"use client";

import { Alert, Box, Button, Group, Image, Text } from "@mantine/core";
import { Dropzone } from "@mantine/dropzone";
import { IconPhotoPlus, IconUpload, IconX } from "@tabler/icons-react";
import { useState } from "react";

type UploadSignature = {
  publicId: string;
  signature: string;
  timestamp: number;
};

export function SiteBannerUploader({
  value,
  onChange,
  disabled = false,
}: Readonly<{
  value: string;
  onChange: (url: string) => void;
  disabled?: boolean;
}>) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDrop(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError(null);
    setIsUploading(true);
    try {
      const signatureResponse = await fetch(
        "/api/admin/site-settings/banner-signature",
        { method: "POST" },
      );
      const configuration = await signatureResponse.json();
      const upload = configuration.upload as UploadSignature | undefined;
      if (
        !signatureResponse.ok ||
        !upload ||
        !configuration.apiKey ||
        !configuration.cloudName
      )
        throw new Error(
          configuration.message ?? "Không thể bắt đầu tải banner.",
        );
      const payload = new FormData();
      payload.append("file", file);
      payload.append("api_key", configuration.apiKey);
      payload.append("timestamp", String(upload.timestamp));
      payload.append("public_id", upload.publicId);
      payload.append("signature", upload.signature);
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${configuration.cloudName}/image/upload`,
        { method: "POST", body: payload },
      );
      const result = await response.json();
      if (!response.ok || !result.secure_url)
        throw new Error(result.error?.message ?? "Không thể tải banner lên.");
      onChange(result.secure_url);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Không thể tải banner lên.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <>
      <Group align="flex-start" gap="md" wrap="wrap">
        {value && (
          <Box
            pos="relative"
            w={{ base: "100%", sm: 360 }}
            h={156}
            bg="gray.0"
            style={{
              overflow: "hidden",
              borderRadius: "var(--mantine-radius-md)",
              border: "1px solid var(--mantine-color-gray-3)",
            }}
          >
            <Image
              src={value}
              alt="Xem trước banner website"
              w="100%"
              h={156}
              fit="cover"
            />
            <Button
              size="xs"
              variant="filled"
              color="dark"
              pos="absolute"
              top={8}
              right={8}
              onClick={() => onChange("")}
              disabled={disabled}
            >
              Gỡ ảnh
            </Button>
          </Box>
        )}
        <Dropzone
          w={{ base: "100%", sm: value ? 300 : 360 }}
          onDrop={handleDrop}
          onReject={() =>
            setError("Chọn ảnh JPG, PNG, WebP hoặc AVIF, tối đa 8 MB.")
          }
          accept={["image/jpeg", "image/png", "image/webp", "image/avif"]}
          maxSize={8 * 1024 * 1024}
          maxFiles={1}
          multiple={false}
          loading={isUploading}
          disabled={isUploading || disabled}
          radius="md"
          p="sm"
        >
          <Group
            justify="center"
            mih={156}
            gap="sm"
            style={{ pointerEvents: "none" }}
          >
            <Dropzone.Accept>
              <IconUpload size={20} />
            </Dropzone.Accept>
            <Dropzone.Reject>
              <IconX size={20} />
            </Dropzone.Reject>
            <Dropzone.Idle>
              <IconPhotoPlus size={20} />
            </Dropzone.Idle>
            <Text size="sm">
              {isUploading ? "Đang tải banner..." : "Chọn ảnh banner mới"}
            </Text>
          </Group>
        </Dropzone>
      </Group>
      {error && <Alert color="red">{error}</Alert>}
    </>
  );
}
