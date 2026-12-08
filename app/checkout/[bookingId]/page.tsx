import Navbar from "@/components/shared/Navbar/Navbar";
import { CheckoutForm } from "@/components/site/checkout-form";
import { requireSession } from "@/lib/session";

export const instant = false;

type PageProps = {
  params: Promise<{ bookingId: string }>;
};

export default async function CheckoutPage({ params }: PageProps) {
  const { bookingId } = await params;
  await requireSession(`/checkout/${bookingId}`);

  return (
    <div>
      <Navbar />
      <main className="mx-auto w-full max-w-5xl px-4 py-10">
        <CheckoutForm bookingId={bookingId} />
      </main>
    </div>
  );
}
