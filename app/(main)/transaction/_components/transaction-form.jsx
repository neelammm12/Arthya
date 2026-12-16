"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs";
import { usePrivacy } from "@/components/privacy-mode";
import { Field, InkPanel, Panel, inputClass } from "@/components/app-ui";
import { createTransaction, updateTransaction } from "@/actions/transaction";

const intervals = [["DAILY", "Daily"], ["WEEKLY", "Weekly"], ["MONTHLY", "Monthly"], ["YEARLY", "Yearly"]];
const chip = "inline-flex h-9 items-center gap-2 rounded-full border bg-background px-3.5 text-sm transition-[border-color,background-color] hover:border-input peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:font-medium peer-focus-visible:ring-4 peer-focus-visible:ring-primary/20";

export function AddTransactionForm({ accounts, categories, initialData, selectedAccount, today, returnPath }) {
  const router = useRouter();
  const { hidden } = usePrivacy();
  const [type, setType] = useState(initialData?.type ?? "EXPENSE");
  const [recurring, setRecurring] = useState(initialData?.isRecurring ?? false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [date, setDate] = useState(initialData?.dateKey ?? today);

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    const data = {
      type,
      amount: fields.get("amount"),
      description: fields.get("description"),
      accountId: fields.get("accountId"),
      category: fields.get("category"),
      date,
      isRecurring: recurring,
      recurringInterval: recurring ? fields.get("recurringInterval") : undefined,
    };
    try {
      const result = initialData ? await updateTransaction(initialData.id, data) : await createTransaction(data);
      if (!result.success) {
        setError(result.error);
        return;
      }
      toast.success(initialData ? "Transaction updated" : "Transaction added");
      router.push(`/account/${result.data.accountId}`);
      router.refresh();
    } catch {
      setError("Could not save the transaction. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <fieldset disabled={busy} className="grid gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <InkPanel className="flex flex-col justify-between gap-10 lg:min-h-[26rem]">
          <Tabs value={type} onValueChange={setType} variant="segment">
            <TabsList aria-label="Transaction type">
              <TabsTrigger value="EXPENSE">Spending</TabsTrigger>
              <TabsTrigger value="INCOME">Income</TabsTrigger>
            </TabsList>
          </Tabs>
          <label htmlFor="transaction-amount" className="block">
            <span className="text-sm text-paper/70">Amount <span className="ml-1 text-xs tracking-wider text-paper/45">USD</span></span>
            <span className="mt-3 flex items-baseline gap-1 border-b border-paper/15 pb-3">
              <span className="font-display text-4xl text-paper/45">$</span>
              <input
                id="transaction-amount"
                name="amount"
                type={hidden ? "password" : "text"}
                inputMode="decimal"
                autoComplete="off"
                defaultValue={initialData?.amount.toFixed(2)}
                placeholder="0.00"
                maxLength={16}
                required
                autoFocus={!initialData}
                className="w-full min-w-0 bg-transparent font-display text-[clamp(3rem,9vw,4.5rem)] font-semibold leading-none tracking-[-0.05em] text-paper outline-none tabular placeholder:text-paper/25"
              />
            </span>
          </label>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={type} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }} className="text-sm text-paper/60">
              {type === "INCOME" ? "Money coming in, like salary, a refund or a gift." : "Money going out, like rent, groceries or a coffee."}
            </motion.p>
          </AnimatePresence>
        </InkPanel>

        <Panel>
          <div className="grid gap-4 xl:grid-cols-2">
            <Field label="Account">
              <select name="accountId" defaultValue={initialData?.accountId ?? selectedAccount} required className={inputClass}>
                {accounts.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </Field>
            <Field label="Date">
              <input type="date" min="1900-01-01" max={today} required value={date} onChange={(event) => setDate(event.target.value)} className={inputClass} />
            </Field>
          </div>

          <fieldset className="mt-5">
            <legend className="text-sm font-medium">Category</legend>
            <div key={type} className="mt-2 flex flex-wrap gap-2">
              {categories.filter((category) => category.type === type).map(({ id, name, color }, index) => (
                <motion.label key={id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.015, duration: 0.2 }} className="cursor-pointer">
                  <input type="radio" name="category" value={id} required defaultChecked={initialData?.type === type && initialData.category === id} className="peer sr-only" />
                  <span className={chip}><span className="size-2 rounded-full" style={{ backgroundColor: color }} /> {name}</span>
                </motion.label>
              ))}
            </div>
          </fieldset>

          <Field label="Description" hint="Optional, but future you will thank you." className="mt-5">
            <input name="description" defaultValue={initialData?.description ?? ""} placeholder="What was this for?" maxLength={200} className={inputClass} />
          </Field>

          <div className="mt-5 rounded-2xl border p-4">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="transaction-repeat" className="grid">
                <span className="text-sm font-medium">Repeat this entry</span>
                <span className="text-xs text-muted-foreground">Due copies are added when you open the workspace.</span>
              </label>
              <Switch id="transaction-repeat" checked={recurring} onCheckedChange={setRecurring} />
            </div>
            <AnimatePresence initial={false}>
              {recurring && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                  <div role="radiogroup" aria-label="Frequency" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {intervals.map(([value, label]) => (
                      <label key={value} className="cursor-pointer">
                        <input type="radio" name="recurringInterval" value={value} defaultChecked={(initialData?.recurringInterval ?? "MONTHLY") === value} className="peer sr-only" />
                        <span className={`${chip} w-full justify-center`}>{label}</span>
                      </label>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {error && (
            <motion.p key={error} role="alert" animate={{ x: [0, -8, 8, -5, 5, 0] }} transition={{ duration: 0.4 }} className="mt-4 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </motion.p>
          )}

          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <Link href={returnPath} className="btn-quiet h-11">Cancel</Link>
            <button type="submit" disabled={busy} className="btn-ember h-11 min-w-40 disabled:opacity-70">
              {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
              {initialData ? "Save changes" : "Add transaction"}
            </button>
          </div>
        </Panel>
      </fieldset>
    </form>
  );
}
