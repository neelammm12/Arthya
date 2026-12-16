import Link from "next/link";
import { ChevronRight, CreditCard, Landmark } from "lucide-react";
import { Money } from "@/components/privacy-mode";
import { cn } from "@/lib/utils";

export function AccountCard({ account }) {
  const { id, name, type, balance, isDefault } = account;
  const savings = type === "SAVINGS";
  const Icon = savings ? Landmark : CreditCard;
  return (
    <Link href={`/account/${id}`} className="group flex items-center gap-3 rounded-2xl px-2 py-2.5 transition-colors hover:bg-muted/70">
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", savings ? "bg-chart-2/15 text-[#a86400] dark:text-chart-2" : "bg-primary/12 text-income")}>
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{name}</span>
        <span className="block text-xs text-muted-foreground">{savings ? "Savings" : "Checking"}{isDefault ? " · Default" : ""}</span>
      </span>
      <Money amount={balance} className="font-mono text-sm tabular" />
      <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}
