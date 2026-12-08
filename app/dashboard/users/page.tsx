import { PageHeader } from "@/components/dashboard/page-header";
import { UserRolePanel } from "@/components/dashboard/user-role-panel";
import { requireAdmin } from "@/lib/session";

export const instant = false;

export default async function DashboardUsersPage() {
  await requireAdmin("/dashboard/users");

  return (
    <div>
      <PageHeader title="Users & roles" description="Manage passenger, operator, and admin roles." />
      <UserRolePanel />
    </div>
  );
}
