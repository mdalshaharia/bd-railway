import { PageHeader } from "@/components/dashboard/page-header";
import { BookingTable } from "@/components/dashboard/booking-table";

// Hint: SCR-016. Fetch all bookings and pass rows into BookingTable.
export default function DashboardBookingsPage() {
  return (
    <div>
      <PageHeader title="Bookings" description="Read-only booking administration." />
      <BookingTable />
    </div>
  );
}
