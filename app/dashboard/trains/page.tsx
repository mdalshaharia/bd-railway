import { PageHeader } from "@/components/dashboard/page-header";
import { TrainTable } from "@/components/dashboard/train-table";

// Hint: SCR-014. Fetch trains and pass rows into TrainTable.
export default function DashboardTrainsPage() {
  return (
    <div>
      <PageHeader title="Trains" description="Manage schedules and fares." />
      <TrainTable />
    </div>
  );
}
