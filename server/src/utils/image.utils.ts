import sharp from "sharp";

const AVATAR_SIZE = 256;
const WEBP_QUALITY = 80;

/**
 * Normalizes orientation, center-crops to 256x256, converts to WebP,
 * and returns a base64 data URL suitable for direct storage in MongoDB
 * and rendering in <img> tags.
 */
export const convertBufferToWebpDataUrl = async (
  buffer: Buffer
): Promise<string> => {
  const webpBuffer = await sharp(buffer)
    .rotate()
    .resize(AVATAR_SIZE, AVATAR_SIZE, { fit: "cover" })
    .webp({ quality: WEBP_QUALITY })
    .toBuffer();

  return `data:image/webp;base64,${webpBuffer.toString("base64")}`;
};

/**
 * Ensures only renderable image URLs (base64 data URLs or HTTP(S) URLs)
 * are returned to clients, filtering out stale S3 object keys.
 */
export const sanitizeImageUrl = (
  imageUrl?: string | null
): string | undefined => {
  if (!imageUrl) return undefined;

  if (
    imageUrl.startsWith("data:image/") ||
    imageUrl.startsWith("https://") ||
    imageUrl.startsWith("http://")
  ) {
    return imageUrl;
  }

  return undefined;
};
