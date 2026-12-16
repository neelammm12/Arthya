import { cookies } from "next/headers";
import { requireUser } from "@/lib/auth";
import { PrivacyProvider } from "@/components/privacy-mode";
import { WorkspaceShell } from "./workspace-shell";

export default async function MainLayout({ children }) {
  const [user, cookieStore] = await Promise.all([requireUser(), cookies()]);
  const initialHidden = cookieStore.get("arthya-hide-amounts")?.value === "1";

  return (
    <PrivacyProvider initialHidden={initialHidden}>
      <WorkspaceShell username={user.username}>{children}</WorkspaceShell>
    </PrivacyProvider>
  );
}
