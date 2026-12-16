import Link from "next/link";
import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

export function BrandMark({ className }) {
  return (
    <span className={cn("grid size-8 shrink-0 place-items-center rounded-[10px] bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/.35)]", className)}>
      <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true">
        <path d="M4.5 16.5 9.5 11l3.2 3.2L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="19" cy="7.5" r="1.9" fill="currentColor" />
      </svg>
    </span>
  );
}

export function Wordmark({ className, href = "/" }) {
  return (
    <Link href={href} aria-label={`${site.name} home`} className={cn("group inline-flex items-center gap-2.5", className)}>
      <BrandMark className="transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-105" />
      <span className="font-display text-[1.35rem] font-semibold lowercase tracking-[-0.04em]">{site.name}</span>
    </Link>
  );
}
