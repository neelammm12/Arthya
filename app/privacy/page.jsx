import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Database, EyeOff, LockKeyhole, Server, Trash2 } from "lucide-react";
import { PublicHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/landing/landing";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { site } from "@/lib/site";

export const metadata = {
  title: "Privacy",
  description: `How ${site.name} stores and uses your finance records.`,
};

const topics = [
  { Icon: Database, heading: "Stored on your machine", description: "Your username, password hash, accounts, budget and transactions live in a local SQLite database. A session cookie keeps you signed in and your browser remembers display preferences." },
  { Icon: Server, heading: "Calculations stay local", description: "Every summary and chart is computed by the computer running the app. There are no bank connections, analytics trackers or outside AI services." },
  { Icon: EyeOff, heading: "Mask or export amounts", description: "Hide amounts on screen when you share your workspace, and download a CSV when you need the raw values." },
  { Icon: Trash2, heading: "Delete your profile", description: "Remove your profile and its records from Settings. CSV files you exported stay on the device where you saved them." },
];

export default function PrivacyPage() {
  return (
    <>
      <PublicHeader />
      <main className="px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
        <div className="mx-auto max-w-[1200px]">
          <Link href="/" className="group inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" /> Back home
          </Link>
          <div className="mt-8 grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-ember"><LockKeyhole className="size-5" aria-hidden="true" /></span>
              <h1 className="mt-6 font-display text-[clamp(2.6rem,6vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
                Privacy, <span className="text-income">plainly.</span>
              </h1>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">
                Your records stay on the computer running {site.name}. You decide what to enter, show and export.
              </p>
              <Link href="/settings" className="btn-quiet mt-6 h-11">Workspace settings <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {topics.map(({ Icon, heading, description }, index) => (
                <ScrollReveal key={heading} delay={index * 0.06}>
                  <article className="h-full rounded-[1.5rem] border bg-card p-6 shadow-soft">
                    <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground"><Icon className="size-5" aria-hidden="true" /></span>
                    <h2 className="mt-4 font-display text-lg font-semibold tracking-tight">{heading}</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
