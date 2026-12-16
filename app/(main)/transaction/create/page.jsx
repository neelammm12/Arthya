import { notFound } from "next/navigation";
import { Plus, Wallet } from "lucide-react";
import { format } from "date-fns";
import { getUserAccounts } from "@/actions/dashboard";
import { getTransaction } from "@/actions/transaction";
import { defaultCategories } from "@/data/categories";
import { CreateAccountDrawer } from "@/components/create-account-drawer";
import { EmptyState, PageHeader, pageClass } from "@/components/app-ui";
import { AddTransactionForm } from "../_components/transaction-form";

export const metadata = { title: "Transaction" };

export default async function AddTransactionPage({ searchParams }) {
  const { edit, account } = await searchParams;
  const accounts = await getUserAccounts();
  const editId = typeof edit === "string" ? edit : null;
  const initialData = editId ? await getTransaction(editId) : null;
  if (editId && !initialData) notFound();
  const selectedAccount = accounts.find(({ id }) => id === account) ?? accounts.find(({ isDefault }) => isDefault) ?? accounts[0];
  const returnPath = initialData ? `/account/${initialData.accountId}` : "/transactions";

  return (
    <div className={pageClass}>
      <PageHeader
        back={{ href: returnPath, label: "Back to ledger" }}
        title={editId ? "Edit transaction" : "New transaction"}
        description={editId ? "Change anything below and save." : "Record money in or out in a few seconds."}
      />
      {accounts.length ? (
        <AddTransactionForm
          key={editId ?? selectedAccount.id}
          accounts={accounts}
          categories={defaultCategories}
          initialData={initialData}
          selectedAccount={selectedAccount.id}
          today={format(new Date(), "yyyy-MM-dd")}
          returnPath={returnPath}
        />
      ) : (
        <EmptyState
          icon={Wallet}
          title="Add your first account"
          action={
            <CreateAccountDrawer>
              <button type="button" className="btn-ember h-10"><Plus className="size-4" aria-hidden="true" /> Add account</button>
            </CreateAccountDrawer>
          }
        >
          Transactions belong to an account. Create a checking or savings account first.
        </EmptyState>
      )}
    </div>
  );
}
