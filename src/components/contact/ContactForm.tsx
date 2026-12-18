"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SITE } from "@/lib/site";

const TOPICS = ["General question", "Buying", "Selling", "My account", "Report a problem"];

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please tell us your name"),
  email: z.string().trim().email("Enter a valid email so we can reply"),
  topic: z.string().min(1),
  message: z.string().trim().min(20, "A little more detail helps (at least 20 characters)").max(1000),
});

type ContactValues = z.infer<typeof contactSchema>;

const fieldClass =
  "w-full rounded-md border bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50";

export default function ContactForm() {
  const { register, handleSubmit, formState, watch } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", topic: TOPICS[0], message: "" },
  });
  const { errors } = formState;

  // there is no mail server behind this project, so we hand a ready-made email to the visitor's own mail app
  const onSubmit = (values: ContactValues) => {
    const subject = `[PixelMart] ${values.topic}`;
    const body = `${values.message}\n\n— ${values.name} (${values.email})`;
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    toast.success("Opening your email app with the message ready to send");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 rounded-3xl border bg-card p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="name" className="text-sm font-medium text-ink">Name</label>
          <Input id="name" autoComplete="name" {...register("name")} aria-invalid={Boolean(errors.name)} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-medium text-ink">Email</label>
          <Input id="email" type="email" autoComplete="email" {...register("email")} aria-invalid={Boolean(errors.email)} />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="topic" className="text-sm font-medium text-ink">Topic</label>
        <select id="topic" {...register("topic")} className={`${fieldClass} h-9 py-0`}>
          {TOPICS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between">
          <label htmlFor="message" className="text-sm font-medium text-ink">Message</label>
          <span className="text-xs text-muted-foreground">{watch("message").length}/1000</span>
        </div>
        <textarea id="message" rows={6} maxLength={1000} {...register("message")} className={`${fieldClass} resize-none`} aria-invalid={Boolean(errors.message)} />
        {errors.message && <p className="text-xs text-destructive">{errors.message.message}</p>}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">This opens your email app with everything filled in.</p>
        <Button type="submit">
          <Send /> Write the email
        </Button>
      </div>
    </form>
  );
}