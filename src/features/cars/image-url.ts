export function getCarImageDeliveryUrl(url: string, width: number) {
  try {
    const imageUrl = new URL(url);
    if (imageUrl.hostname !== "res.cloudinary.com") return url;

    imageUrl.pathname = imageUrl.pathname.replace(
      "/image/upload/",
      `/image/upload/f_auto,q_auto,w_${width},c_limit/`,
    );
    return imageUrl.toString();
  } catch {
    return url;
  }
}
