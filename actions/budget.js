"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { mutationResult, readBudget, setBudget } from "@/lib/ledger";

export async function getCurrentBudget() {
  const { id } = await requireUser();
  return readBudget(id);
}

export async function updateBudget(amount) {
  const { id } = await requireUser();
  const result = mutationResult(() => setBudget(id, amount));
  if (result.success) revalidatePath("/dashboard");
  return result;
}
