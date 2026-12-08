import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireStaff } from "@/lib/session";

export const instant = false;

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const session = await requireStaff("/dashboard");

  return (
    <DashboardShell
      role={session.user.role}
      userName={session.user.name ?? session.user.email}
    >
      {children}
    </DashboardShell>
  );
}
