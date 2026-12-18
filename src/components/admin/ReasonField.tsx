"use client";

type ReasonFieldProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
};

export const MIN_REASON = 5;

export default function ReasonField({ value, onChange, placeholder, label = "Reason" }: ReasonFieldProps) {
  const length = value.trim().length;
  return (
    <div className="space-y-1.5">
      <label htmlFor="moderation-reason" className="text-sm font-medium text-ink">
        {label}
      </label>
      <textarea
        id="moderation-reason"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={300}
        rows={4}
        autoFocus
        placeholder={placeholder}
        className="w-full resize-none rounded-md border bg-card px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      />
      <p className="text-xs text-muted-foreground">
        {length < MIN_REASON ? `At least ${MIN_REASON} characters` : `${value.length}/300`}
      </p>
    </div>
  );
}