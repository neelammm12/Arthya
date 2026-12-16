import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, Plus, Scale } from "lucide-react";
import { getDashboardData, getUserAccounts } from "@/actions/dashboard";
import { AnimatedMoney } from "@/components/privacy-mode";
import { PageHeader, Panel, chipClass, pageClass } from "@/components/app-ui";
import { cn } from "@/lib/utils";
import { TransactionTable } from "../account/_components/transaction-table";

export const metadata = { title: "Transactions" };

export default async function TransactionsPage() {
  const [transactions, accounts] = await Promise.all([getDashboardData(), getUserAccounts()]);
  const totals = transactions.reduce((sum, entry) => {
    sum[entry.type] += Number(entry.amount);
    return sum;
  }, { INCOME: 0, EXPENSE: 0 });

  return (
    <div className={pageClass}>
      <PageHeader
        title="Transactions"
        description="Search, filter and edit every entry."
        actions={
          <>
            <span className={chipClass}>{transactions.length} {transactions.length === 1 ? "entry" : "entries"}</span>
            <Link href="/transaction/create" className="btn-ember h-10"><Plus className="size-4" aria-hidden="true" /> Add transaction</Link>
          </>
        }
      />
      <section aria-label="All-time totals" className="grid gap-3 sm:grid-cols-3">
        <Stat icon={ArrowDownLeft} label="Money in" amount={totals.INCOME} tone="text-income" />
        <Stat icon={ArrowUpRight} label="Money out" amount={totals.EXPENSE} />
        <Stat icon={Scale} label="Net" amount={totals.INCOME - totals.EXPENSE} />
      </section>
      <Panel aria-label="Transaction ledger">
        <TransactionTable transactions={transactions} accounts={accounts} />
      </Panel>
    </div>
  );
}

function Stat({ icon: Icon, label, amount, tone }) {
  return (
    <div className="flex items-center gap-4 rounded-[1.25rem] border bg-card p-4 shadow-soft">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent text-accent-foreground"><Icon className="size-5" aria-hidden="true" /></span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label} · all time</p>
        <AnimatedMoney amount={amount} className={cn("block font-display text-2xl font-semibold tracking-tight tabular", tone)} />
      </div>
    </div>
  );
}
