import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

/** Progress drawn as discrete steps, the recurring Dryrun motif. */
export function StepTrack({ done, total, label, className }: { done: number; total: number; label: string; className?: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} className={cn("flex h-1.5 gap-[3px]", className)}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cn("flex-1 rounded-full transition-colors", i < done ? "bg-primary" : "bg-foreground/10")} />
      ))}
    </div>
  );
}

export function PremiumLock({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs text-muted-foreground", className)}>
      <Lock className="size-3" aria-hidden /> Premium
    </span>
  );
}

export const inputClass = "h-10 w-full rounded-lg border bg-surface px-3 text-base sm:text-sm placeholder:text-muted-foreground";

export function Chip({ active, ...props }: React.ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button type="button" aria-pressed={active}
      className={cn("h-9 shrink-0 rounded-full border px-3.5 text-sm transition-colors", active ? "border-foreground bg-foreground text-background" : "bg-surface hover:bg-muted")}
      {...props} />
  );
}

export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="pt-10 pb-7 sm:pt-14">
      <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
      {children && <p className="mt-2 max-w-xl text-muted-foreground">{children}</p>}
    </header>
  );
}
