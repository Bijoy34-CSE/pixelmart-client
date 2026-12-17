"use client";

import { useRef, useState } from "react";
import { FileArchive, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { uploadProductFile } from "@/lib/upload";
import { formatFileSize } from "@/lib/format";
import type { UploadedFile } from "@/types/seller-product";

type FileUploadFieldProps = {
  value: UploadedFile | null;
  size: number;
  onUploaded: (file: UploadedFile, size: number) => void;
  error?: string;
};

const ACCEPT = ".zip,.rar,.7z,.pdf,.epub,.fig,.psd,.ai,.svg,.png,.pptx,.key,.ttf,.otf,.woff2,.blend,.glb";

export default function FileUploadField({ value, size, onUploaded, error }: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);

  const handleFile = async (file: File) => {
    if (file.size > 50 * 1024 * 1024) {
      toast.error("Files can be up to 50 MB. Try compressing it into a .zip first.");
      return;
    }

    setProgress(0);
    try {
      const result = await uploadProductFile(file, setProgress);
      onUploaded(result.file, result.size);
      toast.success("File uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setProgress(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 rounded-xl border bg-muted/40 p-4">
        <span className="grid size-11 place-items-center rounded-xl bg-card text-primary">
          <FileArchive className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          {progress !== null ? (
            <>
              <p className="text-sm font-medium">Uploading... {progress}%</p>
              <Progress value={progress} className="mt-2 h-1.5" />
            </>
          ) : value ? (
            <>
              <p className="truncate text-sm font-medium">{value.originalName}</p>
              <p className="text-xs text-muted-foreground">{formatFileSize(size)} · stored privately</p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              The file buyers download. Up to 50 MB; it&apos;s never public.
            </p>
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={progress !== null}
          onClick={() => inputRef.current?.click()}
        >
          {progress !== null ? <Loader2 className="animate-spin" /> : <Upload />}
          {value ? "Replace file" : "Choose file"}
        </Button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}