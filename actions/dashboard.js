"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { addAccount, listAccounts, listTransactions, mutationResult } from "@/lib/ledger";

export async function getUserAccounts() {
  const { id } = await requireUser();
  return listAccounts(id);
}

export async function createAccount(data) {
  const { id } = await requireUser();
  const result = mutationResult(() => addAccount(id, data));
  if (result.success) {
    revalidatePath("/dashboard");
    revalidatePath("/accounts");
    revalidatePath("/transaction/create");
  }
  return result;
}

export async function getDashboardData() {
  const { id } = await requireUser();
  return listTransactions(id);
}
