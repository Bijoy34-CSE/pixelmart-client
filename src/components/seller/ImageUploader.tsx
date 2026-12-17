"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { uploadImage } from "@/lib/upload";
import { cn } from "@/lib/utils";

type ImageUploaderProps = {
  value: string[];
  onChange: (urls: string[]) => void;
  max: number;
  error?: string;
};

export default function ImageUploader({ value, onChange, max, error }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);

  const handleFiles = async (files: FileList) => {
    const room = max - value.length;
    const picked = Array.from(files).slice(0, max === 1 ? 1 : room);
    if (picked.length === 0) return;

    setUploading(picked.length);
    const results = await Promise.allSettled(picked.map(uploadImage));
    setUploading(0);

    const urls = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
    results.forEach((r) => r.status === "rejected" && toast.error(r.reason.message));

    // a single-image field replaces; a gallery appends
    onChange(max === 1 ? urls.slice(0, 1) : [...value, ...urls]);
  };

  const canAdd = max === 1 || value.length < max;

  return (
    <div>
      <div className={cn("grid gap-3", max === 1 ? "grid-cols-1 sm:max-w-xs" : "grid-cols-2 sm:grid-cols-3")}>
        {value.map((url) => (
          <div key={url} className="group relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted">
            <Image src={url} alt="" fill unoptimized className="object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((item) => item !== url))}
              aria-label="Remove image"
              className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-ink/80 text-white opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
            >
              <X className="size-4" />
            </button>
          </div>
        ))}

        {canAdd && (max !== 1 || value.length === 0) && (
          <button
            type="button"
            disabled={uploading > 0}
            onClick={() => inputRef.current?.click()}
            className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60"
          >
            {uploading > 0 ? <Loader2 className="size-6 animate-spin" /> : <ImagePlus className="size-6" />}
            {uploading > 0 ? `Uploading ${uploading}...` : max === 1 ? "Upload thumbnail" : "Add previews"}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple={max > 1}
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <p className="mt-2 text-xs text-muted-foreground">
        JPG, PNG or WebP, up to 2 MB each. A 4:3 ratio looks best{max > 1 ? `, up to ${max} images` : ""}.
      </p>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}