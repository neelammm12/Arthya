import Link from "next/link";
import { ArrowUpRight, Download, EyeOff, LogOut, SunMoon } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { signOut } from "@/actions/auth";
import { PrivacyToggle } from "@/components/privacy-mode";
import { ThemePicker } from "@/components/theme-picker";
import { InkPanel, PageHeader, Panel, pageClass } from "@/components/app-ui";
import { DeleteProfileForm } from "./delete-profile-form";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { username } = await requireUser();
  return (
    <div className={pageClass}>
      <PageHeader
        title="Settings"
        description="Profile, appearance, privacy and your data."
        actions={<Link href="/privacy" className="btn-quiet h-10">Privacy notice <ArrowUpRight className="size-4" aria-hidden="true" /></Link>}
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(17rem,0.8fr)_minmax(0,1.2fr)]">
        <InkPanel className="flex flex-col justify-between gap-10">
          <div className="flex min-w-0 items-center gap-4">
            <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary font-display text-2xl font-semibold text-primary-foreground">{username[0]?.toUpperCase()}</span>
            <div className="min-w-0">
              <p className="truncate font-display text-xl font-semibold">{username}</p>
              <p className="text-sm text-paper/60">Local profile on this machine</p>
            </div>
          </div>
          <form action={signOut}>
            <button type="submit" className="inline-flex h-10 items-center gap-2 rounded-full border border-paper/20 px-4 text-sm font-medium transition-colors hover:bg-paper/10">
              <LogOut className="size-4" aria-hidden="true" /> Sign out
            </button>
          </form>
        </InkPanel>
        <Panel title="Preferences" description="Saved in this browser">
          <div className="divide-y">
            <Row icon={SunMoon} title="Appearance" body="Light, dark, or follow your system."><ThemePicker /></Row>
            <Row icon={EyeOff} title="Hide amounts" body="Mask figures and charts while sharing your screen."><PrivacyToggle className="size-10 rounded-full" /></Row>
            <Row icon={Download} title="Export transactions" body="Download your whole ledger as a CSV file.">
              <a href="/api/export" download className="btn-quiet h-10">Download CSV</a>
            </Row>
          </div>
        </Panel>
      </div>
      <Panel title="Delete profile" description="Removes your profile and finance records from this installation." className="border-destructive/30 hover:border-destructive/50">
        <DeleteProfileForm />
      </Panel>
    </div>
  );
}

function Row({ icon: Icon, title, body, children }) {
  return (
    <div className="flex flex-wrap items-center gap-4 py-4 first:pt-0 last:pb-0">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground"><Icon className="size-4" aria-hidden="true" /></span>
      <div className="min-w-40 flex-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{body}</p>
      </div>
      {children}
    </div>
  );
}
