"use client";

import { Alert, Group, Loader, Paper, Progress, Text } from "@mantine/core";
import { Dropzone } from "@mantine/dropzone";
import { IconPhotoPlus, IconUpload, IconX } from "@tabler/icons-react";
import { useState } from "react";
import type { CarImageFormValue } from "../types/car";

const maxFileSize = 10 * 1024 * 1024;
const acceptedMimeTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const allowedFormats = "jpg,jpeg,png,webp,avif";

type UploadSignature = {
  publicId: string;
  signature: string;
  timestamp: number;
};

type UploadConfiguration = {
  apiKey: string;
  cloudName: string;
  uploads: UploadSignature[];
};

type CloudinaryUploadResult = {
  secure_url: string;
  public_id: string;
};

type CarImageUploaderProps = Readonly<{
  remaining: number;
  onAssetUploaded: (publicId: string) => void;
  onUploaded: (images: CarImageFormValue[]) => void;
  onUploadingChange: (isUploading: boolean) => void;
}>;

type UploadProgress = {
  fileSizes: number[];
  loadedBytes: number[];
};

function uploadFile(
  file: File,
  config: UploadConfiguration,
  signature: UploadSignature,
  onProgress: (loadedBytes: number) => void,
) {
  return new Promise<CarImageFormValue>((resolve, reject) => {
    const request = new XMLHttpRequest();
    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", config.apiKey);
    formData.append("timestamp", String(signature.timestamp));
    formData.append("public_id", signature.publicId);
    formData.append("signature", signature.signature);

    request.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`,
    );
    request.onload = () => {
      let result: CloudinaryUploadResult | { error?: { message?: string } };
      try {
        result = JSON.parse(request.responseText || "{}") as
          | CloudinaryUploadResult
          | { error?: { message?: string } };
      } catch {
        reject(new Error("Cloudinary trả về dữ liệu ảnh không hợp lệ."));
        return;
      }
      if (request.status < 200 || request.status >= 300 || !("secure_url" in result)) {
        reject(new Error("error" in result ? result.error?.message : undefined));
        return;
      }

      resolve({
        url: result.secure_url,
        publicId: result.public_id,
        altText: file.name.trim().slice(0, 200),
        isPrimary: false,
      });
    };
    request.onerror = () => reject(new Error("Không thể kết nối tới Cloudinary."));
    request.onabort = () => reject(new Error("Đã huỷ tải ảnh."));
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded);
    };
    request.send(formData);
  });
}

export function CarImageUploader({
  remaining,
  onAssetUploaded,
  onUploaded,
  onUploadingChange,
}: CarImageUploaderProps) {
  const [uploadingCount, setUploadingCount] = useState(0);
  const [totalUploadCount, setTotalUploadCount] = useState(0);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleDrop(files: File[]) {
    const selectedFiles = files.slice(0, remaining);
    if (selectedFiles.length === 0) return;

    setError(null);
    setUploadingCount(selectedFiles.length);
    setTotalUploadCount(selectedFiles.length);
    setUploadProgress({
      fileSizes: selectedFiles.map((file) => file.size),
      loadedBytes: selectedFiles.map(() => 0),
    });
    onUploadingChange(true);
    try {
      const response = await fetch("/api/admin/cars/images/signature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count: selectedFiles.length }),
      });
      const config = (await response.json()) as UploadConfiguration & {
        message?: string;
      };
      if (!response.ok) throw new Error(config.message ?? "Không thể bắt đầu tải ảnh.");

      const outcomes = new Array<CarImageFormValue | null>(selectedFiles.length).fill(null);
      let nextIndex = 0;
      const workerCount = Math.min(3, selectedFiles.length);
      await Promise.all(
        Array.from({ length: workerCount }, async () => {
          while (nextIndex < selectedFiles.length) {
            const index = nextIndex++;
            try {
              const uploadedImage = await uploadFile(
                selectedFiles[index],
                config,
                config.uploads[index],
                (loadedBytes) => {
                  setUploadProgress((current) => {
                    if (!current) return current;
                    const nextLoadedBytes = [...current.loadedBytes];
                    nextLoadedBytes[index] = loadedBytes;
                    return { ...current, loadedBytes: nextLoadedBytes };
                  });
                },
              );
              outcomes[index] = uploadedImage;
              setUploadProgress((current) => {
                if (!current) return current;
                const nextLoadedBytes = [...current.loadedBytes];
                nextLoadedBytes[index] = current.fileSizes[index];
                return { ...current, loadedBytes: nextLoadedBytes };
              });
              if (uploadedImage.publicId) onAssetUploaded(uploadedImage.publicId);
            } catch (uploadError) {
              setError(
                uploadError instanceof Error
                  ? uploadError.message
                  : "Không thể tải ảnh lên.",
              );
            } finally {
              setUploadingCount((count) => count - 1);
            }
          }
        }),
      );

      onUploaded(outcomes.filter((image): image is CarImageFormValue => image !== null));
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Không thể tải ảnh lên.",
      );
      setUploadingCount(0);
      setUploadProgress(null);
    } finally {
      onUploadingChange(false);
    }
  }

  const totalBytes = uploadProgress?.fileSizes.reduce((sum, size) => sum + size, 0) ?? 0;
  const uploadedBytes = uploadProgress?.loadedBytes.reduce((sum, size) => sum + size, 0) ?? 0;
  const progressValue = totalBytes > 0 ? (uploadedBytes / totalBytes) * 100 : 0;
  const completedCount = totalUploadCount - uploadingCount;

  return (
    <>
      <Dropzone
        onDrop={handleDrop}
        onReject={() => setError("Ảnh phải có định dạng JPG, PNG, WebP hoặc AVIF và tối đa 10 MB.")}
        accept={acceptedMimeTypes}
        maxSize={maxFileSize}
        maxFiles={remaining}
        multiple
        disabled={remaining <= 0 || uploadingCount > 0}
        radius="md"
        p="xs"
        styles={(theme) => ({
          root: {
            borderStyle: "dashed",
            borderColor: theme.colors.gray[4],
            backgroundColor: theme.colors.gray[0],
            transition: "border-color 120ms ease, background-color 120ms ease",
            "&:hover": {
              borderColor: theme.colors.blue[5],
              backgroundColor: theme.colors.blue[0],
            },
          },
        })}
        aria-label="Tải ảnh xe lên"
      >
        <Group justify="center" gap="sm" mih={92} style={{ pointerEvents: "none" }}>
          <Dropzone.Accept><IconUpload size={22} /></Dropzone.Accept>
          <Dropzone.Reject><IconX size={22} /></Dropzone.Reject>
          <Dropzone.Idle><IconPhotoPlus size={22} /></Dropzone.Idle>
          <div>
            <Text size="sm" fw={600}>
              {uploadingCount > 0
                ? `Đang tải ${uploadingCount} ảnh...`
                : "Kéo ảnh vào đây hoặc nhấn để chọn"}
            </Text>
            <Text size="xs" c="dimmed" mt={4}>
              {allowedFormats.toUpperCase()} · tối đa 10 MB mỗi ảnh · còn {remaining} ảnh
            </Text>
          </div>
        </Group>
      </Dropzone>
      {uploadingCount > 0 && uploadProgress && (
        <Paper withBorder radius="md" p="sm" bg="blue.0">
          <Group justify="space-between" align="center" mb="xs">
            <Group gap="xs">
              <Loader size={16} color="blue" />
              <Text size="sm" fw={600}>Đang tải ảnh lên</Text>
            </Group>
            <Text size="sm" fw={600} c="blue.8">
              {Math.round(progressValue)}%
            </Text>
          </Group>
          <Progress value={progressValue} size="sm" radius="xl" />
          <Text size="xs" c="dimmed" mt={6}>
            Hoàn tất {completedCount}/{totalUploadCount} ảnh
          </Text>
        </Paper>
      )}
      {error && <Alert color="red" title="Tải ảnh không thành công">{error}</Alert>}
    </>
  );
}
