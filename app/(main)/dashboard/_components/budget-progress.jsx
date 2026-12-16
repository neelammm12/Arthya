"use client";

import { useState, useTransition } from "react";
import { motion } from "motion/react";
import { LockKeyhole, Pencil, Target } from "lucide-react";
import { toast } from "sonner";
import { updateBudget } from "@/actions/budget";
import { Money, usePrivacy } from "@/components/privacy-mode";
import { EmptyState, Field, Panel, inputClass } from "@/components/app-ui";
import { cn } from "@/lib/utils";

const radius = 44;
const circumference = 2 * Math.PI * radius;

export function BudgetProgress({ initialBudget, currentExpenses, month }) {
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const { hidden } = usePrivacy();
  const limit = Number(initialBudget?.amount || 0);
  const remaining = limit - currentExpenses;
  const percent = limit > 0 ? Math.round((currentExpenses / limit) * 100) : 0;
  const over = remaining < 0;
  const tone = over ? "stroke-destructive" : percent >= 80 ? "stroke-warning" : "stroke-primary";

  function save(event) {
    event.preventDefault();
    const amount = Number(new FormData(event.currentTarget).get("amount"));
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Enter a budget greater than zero.");
      return;
    }
    startTransition(async () => {
      try {
        const result = await updateBudget(amount);
        if (!result.success) throw new Error(result.error);
        setEditing(false);
        toast.success("Monthly budget saved.");
      } catch (error) {
        toast.error(error.message || "Could not save your budget.");
      }
    });
  }

  const editButton = !hidden && !editing && limit > 0 ? (
    <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-1 text-sm font-medium text-income">
      <Pencil className="size-3.5" aria-hidden="true" /> Edit
    </button>
  ) : null;

  return (
    <Panel title="Monthly budget" description={month} action={editButton}>
      {hidden ? (
        <EmptyState icon={LockKeyhole} title="Hidden in privacy mode" />
      ) : editing ? (
        <form onSubmit={save} className="grid gap-3">
          <Field label="Monthly limit (USD)">
            <input autoFocus name="amount" type="number" inputMode="decimal" min="0.01" step="0.01" required defaultValue={limit || ""} placeholder="0.00" className={inputClass} />
          </Field>
          <div className="flex gap-2">
            <button type="submit" disabled={pending} className="btn-ember h-10 disabled:opacity-60">{pending ? "Saving…" : "Save budget"}</button>
            <button type="button" onClick={() => setEditing(false)} className="btn-quiet h-10">Cancel</button>
          </div>
        </form>
      ) : limit > 0 ? (
        <div className="flex items-center gap-5" role="progressbar" aria-label="Monthly budget used" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, percent)}>
          <div className="relative size-28 shrink-0">
            <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r={radius} fill="none" strokeWidth="9" className="stroke-muted" />
              <motion.circle
                cx="50" cy="50" r={radius} fill="none" strokeWidth="9" strokeLinecap="round" className={tone}
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: circumference * (1 - Math.min(percent, 100) / 100) }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
            <span className="absolute inset-0 grid place-items-center font-display text-xl font-semibold tabular">{percent}%</span>
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Spent so far</p>
            <Money amount={currentExpenses} className="block font-display text-2xl font-semibold tracking-tight tabular" />
            <p className="text-xs text-muted-foreground">of <Money amount={limit} /></p>
            <p className={cn("mt-2 text-sm font-medium", over ? "text-destructive" : "text-income")}>
              <Money amount={Math.abs(remaining)} /> {over ? "over budget" : "left to spend"}
            </p>
          </div>
        </div>
      ) : (
        <EmptyState icon={Target} title="No budget yet" action={<button type="button" onClick={() => setEditing(true)} className="btn-ember h-10">Set a budget</button>}>
          Set one monthly spending limit across your accounts.
        </EmptyState>
      )}
    </Panel>
  );
}
