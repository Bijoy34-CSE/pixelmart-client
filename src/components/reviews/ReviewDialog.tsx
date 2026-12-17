"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { StarRatingInput } from "./Stars";
import { apiFetch, ApiError } from "@/lib/api";

type ReviewDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: string;
  productName: string;
  existing?: { _id: string; rating: number; comment: string } | null;
  onSaved?: () => void;
};

export default function ReviewDialog({ open, onOpenChange, productId, productName, existing, onSaved }: ReviewDialogProps) {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  // reset to the saved review (or empty) every time the dialog opens
  useEffect(() => {
    if (open) {
      setRating(existing?.rating ?? 0);
      setComment(existing?.comment ?? "");
    }
  }, [open, existing]);

  const handleSave = async () => {
    if (rating < 1) return toast.error("Pick a star rating");
    if (comment.trim().length < 10) return toast.error("Write at least 10 characters");

    setSaving(true);
    try {
      const res = existing
        ? await apiFetch(`/reviews/${existing._id}`, { method: "PATCH", auth: true, body: { rating, comment } })
        : await apiFetch("/reviews", { method: "POST", auth: true, body: { product: productId, rating, comment } });

      toast.success(res.message);
      ["product-reviews", "review-eligibility"].forEach((key) =>
        queryClient.invalidateQueries({ queryKey: [key, productId] })
      );
      queryClient.invalidateQueries({ queryKey: ["my-reviews"] });
      queryClient.invalidateQueries({ queryKey: ["buyer-stats"] });
      onOpenChange(false);
      onSaved?.();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "We couldn't save your review");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{existing ? "Edit your review" : "Write a review"}</DialogTitle>
          <DialogDescription>{productName}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <StarRatingInput value={rating} onChange={setRating} />
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <Label htmlFor="comment">Your review</Label>
              <span className="text-xs text-muted-foreground">{comment.length}/1000</span>
            </div>
            <Textarea
              id="comment"
              rows={5}
              maxLength={1000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What did you like? Anything other buyers should know?"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="animate-spin" />}
            {existing ? "Save changes" : "Post review"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}