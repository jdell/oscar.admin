import type { ReactNode } from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import type { AuthSession, Organization } from "@/lib/types";

interface AppShellProps {
  session: AuthSession;
  organizations: Organization[];
  activeOrgId: string | null;
  children: ReactNode;
}

export function AppShell({
  session,
  organizations,
  activeOrgId,
  children,
}: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-muted/30">
      <Sidebar userDisplayName={session.user.displayName} />
      <div className="flex flex-1 flex-col min-w-0">
        <Topbar
          userDisplayName={session.user.displayName}
          userEmail={session.user.email}
          organizations={organizations}
          activeOrgId={activeOrgId}
        />
        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
