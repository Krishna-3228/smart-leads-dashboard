import { describe, expect, it } from "@jest/globals";
import sharp from "sharp";
import {
  convertBufferToWebpDataUrl,
  sanitizeImageUrl,
} from "../image.utils";

describe("image.utils", () => {
  describe("convertBufferToWebpDataUrl", () => {
    it("converts an input image buffer into a 256x256 WebP data URL", async () => {
      const samplePng = await sharp({
        create: {
          width: 400,
          height: 300,
          channels: 3,
          background: { r: 255, g: 0, b: 0 },
        },
      })
        .png()
        .toBuffer();

      const result = await convertBufferToWebpDataUrl(samplePng);
      expect(result.startsWith("data:image/webp;base64,")).toBe(true);

      const base64Payload = result.replace("data:image/webp;base64,", "");
      const decodedBuffer = Buffer.from(base64Payload, "base64");
      const metadata = await sharp(decodedBuffer).metadata();

      expect(metadata.format).toBe("webp");
      expect(metadata.width).toBe(256);
      expect(metadata.height).toBe(256);
    });
  });

  describe("sanitizeImageUrl", () => {
    it("returns data URLs and http(s) URLs unchanged", () => {
      const dataUrl = "data:image/webp;base64,UklGRh4AAABXRUJQ";
      const httpsUrl = "https://example.com/avatar.webp";

      expect(sanitizeImageUrl(dataUrl)).toBe(dataUrl);
      expect(sanitizeImageUrl(httpsUrl)).toBe(httpsUrl);
    });

    it("filters out legacy S3 object keys and empty values", () => {
      expect(sanitizeImageUrl("profile-images/12345-avatar.png")).toBeUndefined();
      expect(sanitizeImageUrl("")).toBeUndefined();
      expect(sanitizeImageUrl(null)).toBeUndefined();
      expect(sanitizeImageUrl(undefined)).toBeUndefined();
    });
  });
});
