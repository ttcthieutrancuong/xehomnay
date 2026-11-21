import "server-only";

import { createHash, randomUUID } from "node:crypto";

export type CloudinaryFolder = "cars" | "news" | "site";

type CloudinaryConfig = {
  apiKey: string;
  apiSecret: string;
  cloudName: string;
};

function getCloudinaryConfig(): CloudinaryConfig {
  const cloudinaryUrl = process.env.CLOUDINARY_URL;
  if (!cloudinaryUrl) throw new Error("CLOUDINARY_URL chưa được cấu hình.");

  const parsedUrl = new URL(cloudinaryUrl);
  if (parsedUrl.protocol !== "cloudinary:" || !parsedUrl.hostname) {
    throw new Error("CLOUDINARY_URL không hợp lệ.");
  }

  const apiKey = decodeURIComponent(parsedUrl.username);
  const apiSecret = decodeURIComponent(parsedUrl.password);
  if (!apiKey || !apiSecret)
    throw new Error("CLOUDINARY_URL thiếu thông tin xác thực.");
  return { apiKey, apiSecret, cloudName: parsedUrl.hostname };
}

function signParameters(
  parameters: Record<string, string | number | boolean>,
  apiSecret: string,
) {
  const signaturePayload = Object.entries(parameters)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");
  return createHash("sha1")
    .update(`${signaturePayload}${apiSecret}`)
    .digest("hex");
}

export function createManagedImageUploadSignatures(
  count: number,
  folder: CloudinaryFolder,
) {
  const config = getCloudinaryConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const uploads = Array.from({ length: count }, () => {
    const publicId = `xehomnay/${folder}/${randomUUID()}`;
    const parameters = { public_id: publicId, timestamp };
    return {
      publicId,
      signature: signParameters(parameters, config.apiSecret),
      timestamp,
    };
  });
  return { apiKey: config.apiKey, cloudName: config.cloudName, uploads };
}

export function createManagedImageUploadSignature(folder: CloudinaryFolder) {
  const configuration = createManagedImageUploadSignatures(1, folder);
  return {
    apiKey: configuration.apiKey,
    cloudName: configuration.cloudName,
    upload: configuration.uploads[0],
  };
}

export function isManagedImagePublicId(
  folder: CloudinaryFolder,
  publicId: string,
) {
  return new RegExp(`^xehomnay/${folder}/[0-9a-f-]{36}$`).test(publicId);
}

export function isValidManagedImageAsset(
  folder: CloudinaryFolder,
  url: string,
  publicId: string | null,
) {
  if (publicId === null) return true;
  if (!isManagedImagePublicId(folder, publicId)) return false;
  try {
    const imageUrl = new URL(url);
    return (
      imageUrl.protocol === "https:" &&
      imageUrl.hostname === "res.cloudinary.com" &&
      imageUrl.pathname.includes(publicId)
    );
  } catch {
    return false;
  }
}

export async function destroyManagedImages(publicIds: string[]) {
  if (publicIds.length === 0) return;
  const config = getCloudinaryConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const results = await Promise.allSettled(
    publicIds.map(async (publicId) => {
      const parameters = { invalidate: true, public_id: publicId, timestamp };
      const body = new URLSearchParams({
        ...Object.fromEntries(
          Object.entries(parameters).map(([key, value]) => [
            key,
            String(value),
          ]),
        ),
        api_key: config.apiKey,
        signature: signParameters(parameters, config.apiSecret),
      });
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${config.cloudName}/image/destroy`,
        {
          method: "POST",
          body,
          cache: "no-store",
        },
      );
      const result = (await response.json().catch(() => null)) as {
        result?: string;
        error?: { message?: string };
      } | null;
      if (
        !response.ok ||
        (result?.result !== "ok" && result?.result !== "not found")
      ) {
        throw new Error(
          result?.error?.message ?? "Cloudinary không xoá được ảnh.",
        );
      }
      return publicId;
    }),
  );

  return results.map((result, index) => ({
    publicId: publicIds[index],
    success: result.status === "fulfilled",
  }));
}
