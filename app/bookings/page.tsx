import Link from "next/link";
import Navbar from "@/components/shared/Navbar/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Hint: SCR-010. Fetch `/api/v1/bookings/mine` for the signed-in passenger.
export default function BookingsPage() {
  return (
    <div>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl space-y-4 px-4 py-10">
        <h1 className="text-2xl font-semibold tracking-tight">My bookings</h1>
        <Card>
          <CardHeader>
            <CardTitle>No bookings yet</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-zinc-500">
            Replace with a booking list.{" "}
            <Link href="/search" className="font-medium text-zinc-900 hover:underline dark:text-zinc-100">
              Search trains
            </Link>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
