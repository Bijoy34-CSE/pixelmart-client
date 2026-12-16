import { Check, Circle } from "lucide-react";
import { passwordRules } from "@/lib/validations/auth";
import { cn } from "@/lib/utils";

export default function PasswordRules({ value }: { value: string }) {
  return (
    <ul className="mt-2 grid gap-1 sm:grid-cols-3">
      {passwordRules.map((rule) => {
        const passed = rule.test(value);
        return (
          <li
            key={rule.id}
            className={cn(
              "flex items-center gap-1.5 text-xs transition-colors",
              passed ? "text-teal" : "text-muted-foreground"
            )}
          >
            {passed ? <Check className="size-3.5" /> : <Circle className="size-3" />}
            {rule.label}
          </li>
        );
      })}
    </ul>
  );
}