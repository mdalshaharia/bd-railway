import Navbar from "@/components/shared/Navbar/Navbar";
import { BookingsList } from "@/components/site/bookings-list";
import { requireSession } from "@/lib/session";

export const instant = false;

export default async function BookingsPage() {
  await requireSession("/bookings");

  return (
    <div>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl space-y-4 px-4 py-10">
        <h1 className="text-2xl font-semibold tracking-tight">My bookings</h1>
        <BookingsList />
      </main>
    </div>
  );
}
