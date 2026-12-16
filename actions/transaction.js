"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { mutationResult, readTransaction, saveTransaction } from "@/lib/ledger";

export async function createTransaction(data) {
  const { id } = await requireUser();
  const result = mutationResult(() => saveTransaction(id, data));
  if (result.success) {
    revalidatePath("/dashboard");
    revalidatePath("/accounts");
    revalidatePath("/transactions");
    revalidatePath(`/account/${result.data.accountId}`);
  }
  return result;
}

export async function getTransaction(id) {
  const user = await requireUser();
  return readTransaction(user.id, id);
}

export async function updateTransaction(id, data) {
  const user = await requireUser();
  if (typeof id !== "string") return { success: false, error: "Transaction unavailable." };
  const result = mutationResult(() => saveTransaction(user.id, data, id));
  if (result.success) {
    revalidatePath("/dashboard");
    revalidatePath("/accounts");
    revalidatePath("/transactions");
    revalidatePath("/account/[id]", "page");
  }
  return result;
}
