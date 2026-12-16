import Link from "next/link";
import { redirect } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthShowcase } from "@/components/auth-showcase";
import { getUser } from "@/lib/auth";

export default async function AuthLayout({ children }) {
  if (await getUser()) redirect("/dashboard");

  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-5 py-5 sm:px-10">
        <div className="flex items-center justify-between">
          <Wordmark />
          <ThemeToggle className="size-9 rounded-full" />
        </div>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">{children}</main>
        <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <LockKeyhole className="size-3.5" aria-hidden="true" /> Your data stays on this machine.
          <Link href="/privacy" className="font-medium text-income hover:underline">Privacy notice</Link>
        </p>
      </div>
      <AuthShowcase />
    </div>
  );
}
