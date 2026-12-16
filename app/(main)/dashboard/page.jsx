import Link from "next/link";
import { ArrowDownLeft, ArrowRight, ArrowUpRight, CalendarDays, PiggyBank, Plus, Wallet } from "lucide-react";
import { getDashboardData, getUserAccounts } from "@/actions/dashboard";
import { getCurrentBudget } from "@/actions/budget";
import { requireUser } from "@/lib/auth";
import { dateKey } from "@/lib/ledger";
import { cn } from "@/lib/utils";
import { AnimatedMoney } from "@/components/privacy-mode";
import { CreateAccountDrawer } from "@/components/create-account-drawer";
import { EmptyState, InkPanel, PageHeader, Panel, chipClass, pageClass } from "@/components/app-ui";
import { AccountCard } from "./_components/account-card";
import { BudgetProgress } from "./_components/budget-progress";
import { SpendingDonut } from "./_components/spending-donut";
import { DashboardOverview, RecentActivity } from "./_components/transaction-overview";

const monthFormat = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

export default async function DashboardPage() {
  const [user, accounts, transactions, budgetData] = await Promise.all([requireUser(), getUserAccounts(), getDashboardData(), getCurrentBudget()]);
  const today = dateKey();
  const monthKey = today.slice(0, 7);
  const monthLabel = monthFormat.format(new Date(`${today}T12:00:00Z`));
  const totals = transactions.reduce((sum, entry) => {
    if ((entry.dateKey || new Date(entry.date).toISOString()).startsWith(monthKey)) sum[entry.type] += Number(entry.amount);
    return sum;
  }, { INCOME: 0, EXPENSE: 0 });
  const balance = accounts.reduce((sum, account) => sum + Number(account.balance), 0);
  const kept = totals.INCOME - totals.EXPENSE;
  const rate = totals.INCOME > 0 ? Math.round((kept / totals.INCOME) * 100) : null;

  return (
    <div className={pageClass}>
      <PageHeader
        title="Overview"
        description={`Welcome back, ${user.username}.`}
        actions={<span className={chipClass}><CalendarDays className="size-3.5" aria-hidden="true" /> {monthLabel}</span>}
      />
      <section aria-label="This month at a glance" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <InkPanel className="sm:col-span-2 xl:col-span-1">
          <p className="flex items-center gap-2 text-sm text-paper/70"><Wallet className="size-4 text-primary" aria-hidden="true" /> Total balance</p>
          <AnimatedMoney amount={balance} className="mt-3 block font-display text-4xl font-semibold tracking-[-0.04em] tabular" />
          <p className="mt-2 text-xs text-paper/60">Across {accounts.length} {accounts.length === 1 ? "account" : "accounts"}</p>
        </InkPanel>
        <Kpi icon={ArrowDownLeft} label="Money in" amount={totals.INCOME} detail="This month" tone="text-income" />
        <Kpi icon={ArrowUpRight} label="Money out" amount={totals.EXPENSE} detail="This month" />
        <Kpi icon={PiggyBank} label="Kept this month" amount={kept} detail={rate === null ? "No income yet" : `${rate}% of what came in`} />
      </section>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(19rem,1fr)]">
        <div className="grid content-start gap-4">
          <DashboardOverview transactions={transactions} monthKey={monthKey} />
          <RecentActivity accounts={accounts} transactions={transactions.slice(0, 6)} />
        </div>
        <div className="grid content-start gap-4">
          <BudgetProgress initialBudget={budgetData?.budget} currentExpenses={budgetData?.currentExpenses || 0} month={monthLabel} />
          <SpendingDonut transactions={transactions} monthKey={monthKey} />
          <Panel
            title="Accounts"
            description="Balances right now"
            action={
              <CreateAccountDrawer>
                <button type="button" className="inline-flex items-center gap-1 text-sm font-medium text-income"><Plus className="size-4" aria-hidden="true" /> Add</button>
              </CreateAccountDrawer>
            }
          >
            {accounts.length === 0 ? (
              <EmptyState icon={Wallet} title="No accounts yet">Add an account to start tracking your balance.</EmptyState>
            ) : (
              <div className="-mx-2 grid">{accounts.slice(0, 4).map((account) => <AccountCard key={account.id} account={account} />)}</div>
            )}
            {accounts.length > 4 && (
              <Link href="/accounts" className="group mt-2 inline-flex items-center gap-1 text-sm font-medium text-income">
                All accounts <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, label, amount, detail, tone }) {
  return (
    <div className="rounded-[1.25rem] border bg-card p-5 shadow-soft transition-colors hover:border-input sm:p-6">
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="grid size-7 place-items-center rounded-lg bg-accent text-accent-foreground"><Icon className="size-3.5" aria-hidden="true" /></span>
        {label}
      </p>
      <AnimatedMoney amount={amount} className={cn("mt-3 block font-display text-3xl font-semibold tracking-[-0.04em] tabular", tone)} />
      <p className="mt-1.5 text-xs text-muted-foreground">{detail}</p>
    </div>
  );
}
