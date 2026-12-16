import { getUser } from "@/lib/auth";
import { listAccounts, listTransactions } from "@/lib/ledger";
import { defaultCategories } from "@/data/categories";

const noStore = { "Cache-Control": "private, no-store" };
const categories = new Map(defaultCategories.map(({ id, name }) => [id, name]));

function csvText(value) {
  const text = String(value ?? "");
  const safeText = /^[\s\uFEFF]*[=+@\-]|^[\t\r\n]/.test(text) ? "'" + text : text;
  return '"' + safeText.replaceAll('"', '""') + '"';
}

export async function GET() {
  const user = await getUser();
  if (!user) return new Response("Sign in to export transactions.", { status: 401, headers: noStore });

  const accounts = new Map(listAccounts(user.id).map(({ id, name }) => [id, name]));
  const transactions = listTransactions(user.id);
  const lines = ["Date,Type,Amount,Currency,Account,Category,Description,Repeats"];
  for (const entry of transactions) {
    lines.push([
      entry.dateKey, entry.type, entry.amount.toFixed(2), "USD",
      csvText(accounts.get(entry.accountId)),
      csvText(categories.get(entry.category) ?? entry.category),
      csvText(entry.description), entry.recurringInterval ?? "",
    ].join(","));
  }

  return new Response("\uFEFF" + lines.join("\r\n") + "\r\n", {
    headers: {
      ...noStore,
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="arthya-transactions.csv"',
    },
  });
}
