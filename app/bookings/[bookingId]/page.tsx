import Navbar from "@/components/shared/Navbar/Navbar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const instant = false;

type PageProps = {
  params: Promise<{ bookingId: string }>;
};

// Hint: SCR-011. Fetch booking detail + ticket here.
export default async function BookingDetailPage({ params }: PageProps) {
  const { bookingId } = await params;

  return (
    <div>
      <Navbar />
      <main className="mx-auto w-full max-w-3xl space-y-4 px-4 py-10">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Booking {bookingId}</CardTitle>
            <Badge variant="warning">pending</Badge>
          </CardHeader>
          <CardContent className="text-sm text-zinc-500">
            Ticket details placeholder.
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
