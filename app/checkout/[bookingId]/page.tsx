import Navbar from "@/components/shared/Navbar/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const instant = false;

type PageProps = {
  params: Promise<{ bookingId: string }>;
};

// Hint: SCR-006 / SCR-007. Collect passenger details, then hand off to SSLCommerz.
export default async function CheckoutPage({ params }: PageProps) {
  const { bookingId } = await params;

  return (
    <div>
      <Navbar />
      <main className="mx-auto w-full max-w-3xl space-y-4 px-4 py-10">
        <Card>
          <CardHeader>
            <CardTitle>Passenger details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-zinc-500">
            <p>Booking: {bookingId}</p>
            <p>Add passenger name fields and payment review here.</p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
