"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type PhotoFieldProps = {
  value: string;
  onChange: (url: string) => void;
  error?: string;
};

export default function PhotoField({ value, onChange, error }: PhotoFieldProps) {
  const [mode, setMode] = useState<"upload" | "link">("upload");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/upload-image", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      onChange(data.url);
      toast.success("Photo uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="flex items-center gap-4">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-full border bg-muted">
          {value ? (
            <Image src={value} alt="Profile preview" fill unoptimized className="object-cover" />
          ) : (
            <UserRound className="absolute inset-0 m-auto size-7 text-muted-foreground" />
          )}
        </div>

        <div className="flex-1 space-y-2">
          <div className="inline-flex rounded-lg bg-muted p-1 text-xs font-medium">
            {(["upload", "link"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setMode(option)}
                className={cn(
                  "rounded-md px-3 py-1.5 transition-colors",
                  mode === option ? "bg-card text-ink shadow-sm" : "text-muted-foreground"
                )}
              >
                {option === "upload" ? "Upload photo" : "Paste link"}
              </button>
            ))}
          </div>

          {mode === "upload" ? (
            <>
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60"
              >
                {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
                {uploading ? "Uploading..." : "Choose an image (max 2 MB)"}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                  e.target.value = "";
                }}
              />
            </>
          ) : (
            <Input
              placeholder="https://example.com/photo.jpg"
              value={value}
              onChange={(e) => onChange(e.target.value)}
            />
          )}
        </div>
      </div>
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  );
}