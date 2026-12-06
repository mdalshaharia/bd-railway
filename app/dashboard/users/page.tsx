import { PageHeader } from "@/components/dashboard/page-header";
import { UserRolePanel } from "@/components/dashboard/user-role-panel";

// Hint: SCR-017. Fetch users and pass rows into UserRolePanel.
export default function DashboardUsersPage() {
  return (
    <div>
      <PageHeader title="Users & roles" description="Manage passenger, operator, and admin roles." />
      <UserRolePanel />
    </div>
  );
}
