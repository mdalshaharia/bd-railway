import Navbar from "@/components/shared/Navbar/Navbar";
import { BookingDetail } from "@/components/site/booking-detail";
import { requireSession } from "@/lib/session";

export const instant = false;

type PageProps = {
  params: Promise<{ bookingId: string }>;
};

export default async function BookingDetailPage({ params }: PageProps) {
  const { bookingId } = await params;
  await requireSession(`/bookings/${bookingId}`);

  return (
    <div>
      <Navbar />
      <main className="mx-auto w-full max-w-5xl px-4 py-10">
        <BookingDetail bookingId={bookingId} />
      </main>
    </div>
  );
}
