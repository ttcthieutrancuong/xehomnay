import "server-only";

import {
  createManagedImageUploadSignatures,
  destroyManagedImages,
  isManagedImagePublicId,
  isValidManagedImageAsset,
} from "@/server/cloudinary";

export function createCarImageUploadSignatures(count: number) {
  return createManagedImageUploadSignatures(count, "cars");
}

export function isManagedCarImage(publicId: string) {
  return isManagedImagePublicId("cars", publicId);
}

export function isValidCarImageAsset(url: string, publicId: string | null) {
  return isValidManagedImageAsset("cars", url, publicId);
}

export async function destroyCarImages(publicIds: string[]) {
  return destroyManagedImages(publicIds);
}
