"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { accountWithTransactions, mutationResult, removeTransactions, setDefaultAccount } from "@/lib/ledger";

export async function getAccountWithTransactions(accountId) {
  const { id } = await requireUser();
  return accountWithTransactions(id, accountId);
}

export async function bulkDeleteTransactions(transactionIds) {
  const { id } = await requireUser();
  const result = mutationResult(() => removeTransactions(id, transactionIds));
  if (!result.success) return result;

  revalidatePath("/dashboard");
  revalidatePath("/accounts");
  revalidatePath("/transactions");
  revalidatePath("/account/[id]", "page");
  return { success: true };
}

export async function updateDefaultAccount(accountId) {
  const { id } = await requireUser();
  const result = mutationResult(() => setDefaultAccount(id, accountId));
  if (result.success) {
    revalidatePath("/dashboard");
    revalidatePath("/accounts");
    revalidatePath("/transaction/create");
  }
  return result;
}
