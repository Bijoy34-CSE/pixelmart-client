"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";

type DownloadButtonProps = {
  productId: string;
  size?: "sm" | "default";
};

export default function DownloadButton({ productId, size = "sm" }: DownloadButtonProps) {
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const handleDownload = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ url: string }>(`/orders/downloads/${productId}`, { auth: true });
      window.location.assign(res.data.url); // signed link; the file starts downloading right away
      queryClient.invalidateQueries({ queryKey: ["buyer-stats"] });
      queryClient.invalidateQueries({ queryKey: ["my-library"] });
      // downloading the latest version counts as having seen its updates
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Download failed, please try again");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button size={size} onClick={handleDownload} disabled={loading}>
      {loading ? <Loader2 className="animate-spin" /> : <Download />}
      Download
    </Button>
  );
}