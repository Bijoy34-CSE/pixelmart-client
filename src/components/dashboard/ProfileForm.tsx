"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Camera, ExternalLink, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import UserAvatar from "@/components/admin/UserAvatar";
import { authClient } from "@/lib/auth-client";
import { uploadImage } from "@/lib/upload";
import { formatDate } from "@/lib/format";
import { useRouter } from "next/navigation";
const profileSchema = z.object({
  name: z.string().trim().min(2, "Name needs at least 2 characters").max(50, "Keep it under 50 characters"),
  phone: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\+?[0-9][0-9\s-]{6,18}$/.test(v), "Enter a valid phone number, e.g. +8801712345678"),
  bio: z.string().trim().max(300, "Keep your bio under 300 characters"),
});

type ProfileValues = z.infer<typeof profileSchema>;

type SessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string;
  status?: string;
  phone?: string | null;
  bio?: string | null;
  createdAt?: Date | string;
};

const MAX_PHOTO = 2 * 1024 * 1024;

function ProfileEditor({ user }: { user: SessionUser }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState(user.image ?? null);
  const [uploading, setUploading] = useState(false);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, phone: user.phone ?? "", bio: user.bio ?? "" },
  });
  const { register, handleSubmit, formState, watch, reset } = form;
  const bioLength = watch("bio")?.length ?? 0;
  const imageChanged = image !== (user.image ?? null);

  const onPhoto = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image file");
    if (file.size > MAX_PHOTO) return toast.error("Photos can be up to 2 MB");

    setUploading(true);
    try {
      setImage(await uploadImage(file));
    } catch {
      toast.error("Couldn't upload the photo, please try again");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const onSubmit = async (values: ProfileValues) => {
    const { error } = await authClient.updateUser({
      name: values.name,
      phone: values.phone,
      bio: values.bio,
      ...(imageChanged && image ? { image } : {}),
    });
    if (error) return toast.error(error.message ?? "Couldn't save your profile");
    toast.success("Profile updated");
    reset(values);
    router.refresh(); // the sidebar gets its user from the server, so pull the fresh name and photo
  };

  const preview = { name: watch("name") || user.name, image };

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      {/* identity card: what others see, plus the fields only an admin can change */}
      <aside className="h-fit rounded-2xl border bg-card p-6 text-center">
        <div className="relative mx-auto w-fit">
          <UserAvatar user={preview} size="size-24" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            aria-label="Change photo"
            className="absolute right-0 bottom-0 grid size-8 place-items-center rounded-full border-2 border-card bg-ink text-white transition hover:bg-primary disabled:opacity-70"
          >
            {uploading ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => onPhoto(e.target.files?.[0])}
          />
        </div>

        <p className="mt-4 font-heading text-lg font-semibold text-ink">{preview.name}</p>
        <p className="text-sm text-muted-foreground">{user.email}</p>

        <div className="mt-4 flex justify-center gap-2">
          <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-medium text-white capitalize">{user.role}</span>
          {user.status && <StatusBadge status={user.status} />}
        </div>

        {user.createdAt && (
          <p className="mt-4 text-xs text-muted-foreground">Member since {formatDate(String(user.createdAt))}</p>
        )}

        {user.role === "seller" && (
          <Link
            href={`/sellers/${user.id}`}
            target="_blank"
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            View public profile <ExternalLink className="size-3.5" />
          </Link>
        )}
      </aside>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 rounded-2xl border bg-card p-6" noValidate>
        <div className="space-y-1.5">
          <label htmlFor="name" className="text-sm font-medium text-ink">
            Full name
          </label>
          <Input id="name" {...register("name")} aria-invalid={Boolean(formState.errors.name)} />
          {formState.errors.name && <p className="text-xs text-destructive">{formState.errors.name.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-medium text-ink">
            Email
          </label>
          <div className="relative">
            <Input id="email" value={user.email} disabled className="pr-9" />
            <Lock className="absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
          </div>
          <p className="text-xs text-muted-foreground">Your email is your login, so it can&apos;t be changed here.</p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="phone" className="text-sm font-medium text-ink">
            Phone <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <Input id="phone" type="tel" placeholder="+8801712345678" {...register("phone")} aria-invalid={Boolean(formState.errors.phone)} />
          {formState.errors.phone && <p className="text-xs text-destructive">{formState.errors.phone.message}</p>}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="bio" className="text-sm font-medium text-ink">
              Bio <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <span className="text-xs text-muted-foreground">{bioLength}/300</span>
          </div>
          <textarea
            id="bio"
            rows={4}
            maxLength={300}
            placeholder={user.role === "seller" ? "Tell buyers what you make and how you work." : "A line or two about you."}
            {...register("bio")}
            className="w-full resize-none rounded-md border bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          />
          {formState.errors.bio && <p className="text-xs text-destructive">{formState.errors.bio.message}</p>}
          {user.role === "seller" && (
            <p className="text-xs text-muted-foreground">Shown on your public seller page.</p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5">
          <p className="text-xs text-muted-foreground">Role and account status are managed by PixelMart admins.</p>
          <Button type="submit" disabled={formState.isSubmitting || uploading || (!formState.isDirty && !imageChanged)}>
            {formState.isSubmitting && <Loader2 className="animate-spin" />}
            Save changes
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function ProfileForm({ description }: { description: string }) {
  const { data, isPending } = authClient.useSession();

  return (
    <>
      <PageHeader title="Profile" description={description} />
      {isPending || !data ? (
        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      ) : (
        <ProfileEditor key={data.user.id} user={data.user as SessionUser} />
      )}
    </>
  );
}