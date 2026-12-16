"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Landmark, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { Field, inputClass } from "@/components/app-ui";
import { createAccount } from "@/actions/dashboard";
import { cn } from "@/lib/utils";

const types = [
  { value: "CURRENT", label: "Checking", hint: "Everyday spending", Icon: CreditCard },
  { value: "SAVINGS", label: "Savings", hint: "Money set aside", Icon: Landmark },
];

export function CreateAccountDrawer({ children }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  function handleOpenChange(next) {
    if (pending) return;
    setError("");
    setOpen(next);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const result = await createAccount({
        name: form.get("name"),
        type: form.get("type"),
        balance: form.get("balance"),
        isDefault: form.has("isDefault"),
      });
      if (!result.success) {
        setError(result.error);
        return;
      }
      setOpen(false);
      router.refresh();
      toast.success("Account added");
    } catch {
      setError("Could not add the account. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange} shouldScaleBackground={false}>
      <DrawerTrigger asChild>{children}</DrawerTrigger>
      <DrawerContent className="mx-auto max-h-[92svh] max-w-lg overflow-y-auto rounded-t-[1.75rem] border bg-card">
        <DrawerHeader className="px-6 pb-2 pt-4 text-left">
          <DrawerTitle className="font-display text-2xl font-semibold tracking-tight">New account</DrawerTitle>
          <DrawerDescription>Start with today’s balance. New activity is tracked from there.</DrawerDescription>
        </DrawerHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 px-6 pb-7 pt-2">
          <fieldset disabled={pending} className="grid gap-4">
            <Field label="Account name">
              <input name="name" placeholder="Everyday checking" autoComplete="off" maxLength={80} required className={inputClass} />
            </Field>
            <fieldset>
              <legend className="mb-1.5 text-sm font-medium">Type</legend>
              <div className="grid grid-cols-2 gap-2">
                {types.map(({ value, label, hint, Icon }, index) => (
                  <label key={value} className="cursor-pointer">
                    <input type="radio" name="type" value={value} defaultChecked={index === 0} className="peer sr-only" />
                    <span className="flex items-center gap-3 rounded-2xl border p-3 transition-colors hover:border-input peer-checked:border-primary peer-checked:bg-primary/10 peer-focus-visible:ring-4 peer-focus-visible:ring-primary/20">
                      <Icon className="size-5 text-income" aria-hidden="true" />
                      <span><span className="block text-sm font-medium">{label}</span><span className="block text-xs text-muted-foreground">{hint}</span></span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Field label="Starting balance (USD)">
              <span className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <input name="balance" inputMode="decimal" placeholder="0.00" defaultValue="0.00" maxLength={16} required className={cn(inputClass, "pl-7 tabular")} />
              </span>
            </Field>
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border bg-muted/40 p-3 text-sm">
              <input name="isDefault" type="checkbox" className="mt-0.5 size-4 accent-primary" />
              <span><span className="block font-medium">Make this my default</span><span className="block text-muted-foreground">Preselected when you add transactions.</span></span>
            </label>
          </fieldset>
          {error && <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
          <div className="flex justify-end gap-2">
            <DrawerClose asChild><button type="button" disabled={pending} className="btn-quiet h-11">Cancel</button></DrawerClose>
            <button type="submit" disabled={pending} className="btn-ember h-11 disabled:opacity-70">
              {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />} Add account
            </button>
          </div>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
