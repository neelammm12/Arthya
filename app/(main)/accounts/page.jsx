import { Plus, Wallet } from "lucide-react";
import { getUserAccounts } from "@/actions/dashboard";
import { CreateAccountDrawer } from "@/components/create-account-drawer";
import { AnimatedMoney } from "@/components/privacy-mode";
import { AccountTile } from "@/components/account-tile";
import { EmptyState, InkPanel, PageHeader, pageClass } from "@/components/app-ui";

export const metadata = { title: "Accounts" };

export default async function AccountsPage() {
  const accounts = await getUserAccounts();
  const sum = (filter) => accounts.filter(filter).reduce((total, account) => total + Number(account.balance), 0);
  const addButton = (
    <CreateAccountDrawer>
      <button type="button" className="btn-ember h-10"><Plus className="size-4" aria-hidden="true" /> Add account</button>
    </CreateAccountDrawer>
  );

  return (
    <div className={pageClass}>
      <PageHeader title="Accounts" description="Checking, savings and everything in between." actions={addButton} />
      <InkPanel className="grid gap-6 sm:grid-cols-[1.4fr_1fr_1fr] sm:items-end">
        <div>
          <p className="flex items-center gap-2 text-sm text-paper/70"><Wallet className="size-4 text-primary" aria-hidden="true" /> Total balance</p>
          <AnimatedMoney amount={sum(() => true)} className="mt-3 block font-display text-[clamp(2.2rem,5vw,3.4rem)] font-semibold tracking-[-0.05em] tabular" />
          <p className="mt-1 text-xs text-paper/60">{accounts.length} {accounts.length === 1 ? "account" : "accounts"}</p>
        </div>
        <Split label="Checking" amount={sum(({ type }) => type !== "SAVINGS")} />
        <Split label="Savings" amount={sum(({ type }) => type === "SAVINGS")} />
      </InkPanel>
      {accounts.length === 0 ? (
        <EmptyState icon={Wallet} title="No accounts yet" action={addButton}>Add a checking or savings account with today’s balance.</EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {accounts.map((account, index) => <AccountTile key={account.id} account={account} index={index} />)}
          <CreateAccountDrawer>
            <button type="button" className="grid min-h-52 place-items-center rounded-[1.5rem] border-2 border-dashed text-muted-foreground transition-colors hover:border-primary hover:text-foreground">
              <span className="grid justify-items-center gap-2 text-sm font-medium"><Plus className="size-6" aria-hidden="true" /> Add account</span>
            </button>
          </CreateAccountDrawer>
        </div>
      )}
    </div>
  );
}

function Split({ label, amount }) {
  return (
    <div className="rounded-2xl border border-paper/10 bg-paper/[0.05] p-4">
      <p className="text-xs text-paper/60">{label}</p>
      <AnimatedMoney amount={amount} className="mt-1 block font-display text-xl font-semibold tabular" />
    </div>
  );
}
