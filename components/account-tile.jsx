"use client";

import { useTransition } from "react";
import Link from "next/link";
import { ArrowUpRight, CreditCard, Landmark, Star } from "lucide-react";
import { toast } from "sonner";
import { updateDefaultAccount } from "@/actions/account";
import { Money } from "@/components/privacy-mode";
import { TiltCard } from "@/components/motion/tilt-card";
import { cn } from "@/lib/utils";

const skins = [
  "bg-ink text-paper",
  "bg-primary text-primary-foreground",
  "bg-chart-2 text-ink",
  "border bg-card text-foreground",
];

export function AccountTile({ account, index }) {
  const { id, name, type, balance, isDefault } = account;
  const [pending, startTransition] = useTransition();
  const savings = type === "SAVINGS";
  const Icon = savings ? Landmark : CreditCard;

  function makeDefault() {
    startTransition(async () => {
      try {
        const result = await updateDefaultAccount(id);
        if (!result.success) throw new Error(result.error);
        toast.success(`${name} is now your default account.`);
      } catch (error) {
        toast.error(error.message || "Could not update the default account.");
      }
    });
  }

  return (
    <TiltCard max={6} glare={false} className="h-full">
      <article className={cn("relative flex h-full min-h-52 flex-col justify-between overflow-hidden rounded-[1.5rem] p-5 shadow-float", skins[index % skins.length])}>
        <div aria-hidden="true" className="absolute -right-12 -top-12 size-44 rounded-full bg-white/15 blur-2xl" />
        <div className="relative flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate font-medium">{name}</h2>
            <p className="text-xs opacity-70">{savings ? "Savings" : "Checking"}</p>
          </div>
          <Icon className="size-5 shrink-0 opacity-80" aria-hidden="true" />
        </div>
        <div className="relative mt-8">
          <p className="text-xs opacity-70">Balance</p>
          <Money amount={balance} className="block font-display text-3xl font-semibold tracking-[-0.04em] tabular" />
        </div>
        <div className="relative mt-5 flex items-center justify-between gap-2">
          {isDefault ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-current/10 px-2.5 py-1 text-xs font-medium"><Star className="size-3 fill-current" aria-hidden="true" /> Default</span>
          ) : (
            <button type="button" onClick={makeDefault} disabled={pending} className="rounded-full bg-current/10 px-2.5 py-1 text-xs font-medium transition-colors hover:bg-current/20 disabled:opacity-60">
              {pending ? "Saving…" : "Make default"}
            </button>
          )}
          <Link href={`/account/${id}`} className="inline-flex items-center gap-1 rounded-full bg-current/10 px-3 py-1 text-xs font-medium transition-colors hover:bg-current/20">
            Open <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </article>
    </TiltCard>
  );
}
