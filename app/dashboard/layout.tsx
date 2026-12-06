import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

// Hint: protected staff layout. Session/role checks happen in proxy + API.
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
