import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export const pageClass = "grid gap-6 animate-in fade-in-0 slide-in-from-bottom-2 duration-500";
export const inputClass =
  "h-11 w-full min-w-0 rounded-xl border bg-background px-3.5 text-[15px] outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15 disabled:opacity-60";
export const chipClass = "inline-flex h-9 items-center gap-1.5 rounded-full border bg-card px-3.5 text-xs font-medium text-muted-foreground";

export function PageHeader({ title, description, back, actions }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="group mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" /> {back.label}
          </Link>
        )}
        <h1 className="font-display text-[clamp(2rem,4.2vw,3rem)] font-semibold leading-none tracking-[-0.05em] [overflow-wrap:anywhere]">{title}</h1>
        {description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({ title, description, action, className, children, ...props }) {
  return (
    <section className={cn("min-w-0 rounded-[1.25rem] border bg-card p-5 shadow-soft transition-colors hover:border-input sm:p-6", className)} {...props}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="font-display text-lg font-semibold tracking-[-0.02em]">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function InkPanel({ className, children }) {
  return (
    <div className={cn("relative isolate overflow-hidden rounded-[1.25rem] bg-ink p-5 text-paper shadow-float sm:p-6", className)}>
      <div aria-hidden="true" className="absolute -right-16 -top-20 -z-10 size-64 rounded-full bg-primary/35 blur-[70px]" />
      {children}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children, action, className }) {
  return (
    <div role="status" className={cn("grid justify-items-center gap-2 rounded-2xl border border-dashed px-5 py-9 text-center", className)}>
      {Icon && <span className="grid size-11 place-items-center rounded-2xl bg-accent text-accent-foreground"><Icon className="size-5" aria-hidden="true" /></span>}
      {title && <p className="font-medium">{title}</p>}
      {children && <p className="max-w-xs text-sm text-muted-foreground">{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function Field({ label, hint, className, children }) {
  return (
    <label className={cn("grid gap-1.5 text-sm font-medium", className)}>
      {label}
      {children}
      {hint && <span className="text-xs font-normal text-muted-foreground">{hint}</span>}
    </label>
  );
}
