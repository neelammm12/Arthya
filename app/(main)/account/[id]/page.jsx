import Link from "next/link";
import { notFound } from "next/navigation";
import { CreditCard, Landmark, Plus } from "lucide-react";
import { getAccountWithTransactions } from "@/actions/account";
import { dateKey } from "@/lib/ledger";
import { AnimatedMoney } from "@/components/privacy-mode";
import { InkPanel, PageHeader, Panel, pageClass } from "@/components/app-ui";
import { AccountChart } from "../_components/account-chart";
import { TransactionTable } from "../_components/transaction-table";

export default async function AccountPage({ params }) {
  const { id } = await params;
  const account = await getAccountWithTransactions(id);
  if (!account) notFound();
  const { transactions, name, type, balance, isDefault } = account;
  const savings = type === "SAVINGS";
  const Icon = savings ? Landmark : CreditCard;

  return (
    <div className={pageClass}>
      <PageHeader
        back={{ href: "/accounts", label: "All accounts" }}
        title={name}
        description={`${savings ? "Savings" : "Checking"} account${isDefault ? " · Default for new entries" : ""}`}
        actions={<Link href={`/transaction/create?account=${id}`} className="btn-ember h-10"><Plus className="size-4" aria-hidden="true" /> Add to this account</Link>}
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(17rem,1fr)]">
        <InkPanel className="flex flex-col justify-between gap-8 lg:order-last">
          <div>
            <p className="flex items-center gap-2 text-sm text-paper/70"><Icon className="size-4 text-primary" aria-hidden="true" /> Current balance</p>
            <AnimatedMoney amount={balance} className="mt-3 block font-display text-[clamp(2.2rem,4vw,3rem)] font-semibold tracking-[-0.05em] tabular" />
          </div>
          <p className="text-sm text-paper/60">{transactions.length} {transactions.length === 1 ? "transaction" : "transactions"} recorded</p>
        </InkPanel>
        <AccountChart transactions={transactions} todayKey={dateKey()} />
      </div>
      <Panel title="Transactions" description="Everything recorded in this account">
        <TransactionTable transactions={transactions} />
      </Panel>
    </div>
  );
}
