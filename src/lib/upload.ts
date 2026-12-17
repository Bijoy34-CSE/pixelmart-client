import { apiFetch } from "./api";
import type { UploadedFile } from "@/types/seller-product";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

// images go through our own route so the imgbb key never reaches the browser
export async function uploadImage(file: File) {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error("Use a JPG, PNG or WebP image");
  if (file.size > 2 * 1024 * 1024) throw new Error(`${file.name} is over 2 MB`);

  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch("/api/upload-image", { method: "POST", body: formData });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message ?? "Image upload failed");
  return data.url as string;
}

// the product file goes straight to private storage with a one-time signed url,
// so large files never pass through our server (vercel caps request bodies at 4.5 MB)
export async function uploadProductFile(file: File, onProgress: (percent: number) => void) {
  const { data } = await apiFetch<{ key: string; signedUrl: string }>("/products/seller/upload-url", {
    method: "POST",
    auth: true,
    body: { fileName: file.name, fileSize: file.size },
  });

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest(); // fetch can't report upload progress, xhr can
    xhr.open("PUT", data.signedUrl);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error("Upload failed, please try again")));
    xhr.onerror = () => reject(new Error("Upload failed, check your connection"));

    const body = new FormData();
    body.append("cacheControl", "3600");
    body.append("", file);
    xhr.send(body);
  });

  const uploaded: UploadedFile = {
    key: data.key,
    originalName: file.name,
    mimeType: file.type || "application/octet-stream",
  };
  return { file: uploaded, size: file.size };
}

const extensionToType: Record<string, string> = {
  zip: "ZIP", rar: "ZIP", "7z": "ZIP",
  pdf: "PDF", epub: "EPUB", fig: "Figma",
  psd: "PSD", ai: "AI", svg: "SVG", png: "PNG",
  pptx: "PPTX", key: "Keynote",
  ttf: "TTF/OTF", otf: "TTF/OTF", woff2: "TTF/OTF",
  blend: "BLEND/GLB", glb: "BLEND/GLB",
};

export const guessFileType = (fileName: string) =>
  extensionToType[fileName.split(".").pop()?.toLowerCase() ?? ""] ?? "";