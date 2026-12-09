"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiClientError } from "@/lib/api";
import { getBooking, initiatePayment, type Booking } from "@/lib/railway";
import { cn } from "@/lib/utils";

type CheckoutFormProps = {
  bookingId: string;
};

function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: currency || "BDT",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency || "BDT"} ${amount}`;
  }
}

function formatDuration(ms: number): string {
  if (ms <= 0) return "Expired";
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function statusLabel(status: Booking["status"]): string {
  if (status === "confirmed") return "Confirmed";
  if (status === "expired") return "Hold expired";
  if (status === "refund_notice") return "Refund notice";
  return "Seats held";
}

export function CheckoutForm({ bookingId }: CheckoutFormProps) {
  const router = useRouter();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [names, setNames] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clock, setClock] = useState(() => Date.now());

  useEffect(() => {
    let active = true;

    getBooking(bookingId)
      .then((next) => {
        if (!active) return;
        setBooking(next);
        setNames(
          Array.from({ length: next.seatCount || next.seats.length }, (_, index) => {
            return next.passengerNames[index] ?? "";
          }),
        );
        setClock(Date.now());
        setLoading(false);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setLoading(false);

        if (loadError instanceof ApiClientError && loadError.status === 401) {
          router.push(`/sign-in?next=${encodeURIComponent(`/checkout/${bookingId}`)}`);
          return;
        }

        setError(
          loadError instanceof ApiClientError
            ? loadError.message
            : "Could not load this booking.",
        );
      });

    return () => {
      active = false;
    };
  }, [bookingId, router]);

  useEffect(() => {
    if (!booking?.holdExpiresAt || booking.status !== "pending") return;

    const timer = window.setInterval(() => setClock(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [booking?.holdExpiresAt, booking?.status]);

  async function reloadBooking() {
    setLoading(true);
    setError(null);

    try {
      const next = await getBooking(bookingId);
      setBooking(next);
      setNames(
        Array.from({ length: next.seatCount || next.seats.length }, (_, index) => {
          return next.passengerNames[index] ?? "";
        }),
      );
      setClock(Date.now());
    } catch (loadError) {
      if (loadError instanceof ApiClientError && loadError.status === 401) {
        router.push(`/sign-in?next=${encodeURIComponent(`/checkout/${bookingId}`)}`);
        return;
      }
      setError(
        loadError instanceof ApiClientError
          ? loadError.message
          : "Could not load this booking.",
      );
    } finally {
      setLoading(false);
    }
  }

  const remainingMs = booking?.holdExpiresAt
    ? new Date(booking.holdExpiresAt).getTime() - clock
    : null;
  const holdExpired =
    booking?.status === "expired" ||
    booking?.holdExpired === true ||
    (remainingMs !== null && remainingMs <= 0);

  const canSubmit = useMemo(() => {
    return (
      booking?.status === "pending" &&
      !holdExpired &&
      names.length > 0 &&
      names.every((name) => name.trim().length > 0)
    );
  }, [booking?.status, holdExpired, names]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!booking || submitting || !canSubmit) return;

    setSubmitting(true);
    setError(null);

    try {
      const result = await initiatePayment(
        booking.id,
        names.map((name) => name.trim()),
      );
      window.location.assign(result.checkout.redirectUrl);
    } catch (submitError) {
      if (submitError instanceof ApiClientError && submitError.status === 401) {
        router.push(`/sign-in?next=${encodeURIComponent(`/checkout/${booking.id}`)}`);
        return;
      }

      setError(
        submitError instanceof ApiClientError
          ? submitError.message
          : "Could not start payment. Please try again.",
      );

      if (
        submitError instanceof ApiClientError &&
        (submitError.code === "HOLD_EXPIRED" ||
          submitError.code === "BOOKING_NOT_PAYABLE" ||
          submitError.status === 409)
      ) {
        await reloadBooking();
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardContent className="space-y-4 p-6">
            <div className="h-6 w-1/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-12 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
            <div className="h-12 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="h-48 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!booking) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Booking unavailable</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-zinc-600 dark:text-zinc-400">
          <p>{error ?? "We could not find this booking."}</p>
          <Button onClick={() => void reloadBooking()}>Try again</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Link href="/search" className="text-sm font-medium text-[#DA924E] hover:underline">
          Back to search
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Passenger details
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {booking.trainName ?? "Train booking"}
          {booking.trainNumber ? ` #${booking.trainNumber}` : ""}
        </p>
      </div>

      {booking.status !== "pending" ? (
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>{statusLabel(booking.status)}</CardTitle>
            <Badge variant={booking.status === "confirmed" ? "success" : "secondary"}>
              {booking.status}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-zinc-600 dark:text-zinc-400">
            <p>
              {booking.status === "confirmed"
                ? "This booking is already confirmed."
                : booking.status === "refund_notice"
                  ? booking.refundNotice?.message ??
                    "Ticket is not available anymore. Your money will be refunded in 48 hours."
                  : "These seats are no longer held. Please select seats again."}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/bookings/${booking.id}`}
                className="inline-flex h-10 items-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white dark:bg-zinc-50 dark:text-zinc-900"
              >
                View booking
              </Link>
              {booking.status !== "confirmed" ? (
                <Link
                  href="/search"
                  className="inline-flex h-10 items-center rounded-md border border-zinc-200 px-4 text-sm font-medium dark:border-zinc-800"
                >
                  Search trains
                </Link>
              ) : null}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Passenger names</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {booking.seats.map((seat, index) => (
                  <div key={`${seat.coachId}:${seat.seatId}`} className="space-y-2">
                    <Label htmlFor={`passenger-${index}`}>
                      Coach {seat.coachCode} Â· Seat {seat.seatNumber ?? seat.seatId}
                    </Label>
                    <Input
                      id={`passenger-${index}`}
                      value={names[index] ?? ""}
                      onChange={(event) => {
                        const next = [...names];
                        next[index] = event.target.value;
                        setNames(next);
                      }}
                      placeholder="Passenger full name"
                      autoComplete="name"
                      disabled={holdExpired || submitting}
                    />
                  </div>
                ))}

                {error ? (
                  <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-700 dark:bg-red-950/40 dark:text-red-100">
                    {error}
                  </div>
                ) : null}

                <div className="flex flex-col gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                  <p className="text-xs text-zinc-500">
                    {holdExpired
                      ? "Your hold has expired. Please go back and select seats again."
                      : `Seats are held for ${formatDuration(remainingMs ?? 0)}. Names must match the number of seats.`}
                  </p>
                  <Button type="submit" className="w-full" disabled={!canSubmit || submitting}>
                    {submitting
                      ? "Redirecting to SSLCommerz..."
                      : `Pay ${formatMoney(booking.totalAmount, booking.currency)} with SSLCommerz`}
                  </Button>
                  <p className="text-center text-xs text-zinc-500">
                    You will be redirected to SSLCommerz to complete payment securely. Card
                    details are never entered on this site.
                  </p>
                </div>
              </CardContent>
            </Card>
          </form>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle>Journey</CardTitle>
                <Badge variant={holdExpired ? "secondary" : "warning"}>
                  {holdExpired ? "Expired" : "Held"}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div>
                  <p className="font-semibold">
                    {booking.fromStation} â†’ {booking.toStation}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {booking.travelDate ?? "Travel date"}
                    {booking.departureTime ? ` Â· ${booking.departureTime}` : ""}
                  </p>
                </div>

                <ul className="space-y-2">
                  {booking.seats.map((seat) => (
                    <li
                      key={`${seat.coachId}:${seat.seatId}`}
                      className="flex items-center justify-between rounded-md border border-zinc-200 px-3 py-2 dark:border-zinc-800"
                    >
                      <span>
                        {seat.coachCode} Â· Seat {seat.seatNumber ?? seat.seatId}
                      </span>
                      <span className="text-xs text-zinc-500">{seat.seatId}</span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-600 dark:text-zinc-400">Passengers</span>
                    <span className="font-semibold">{booking.seatCount}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-600 dark:text-zinc-400">Total fare</span>
                    <span className="font-semibold">
                      {formatMoney(booking.totalAmount, booking.currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-600 dark:text-zinc-400">Reference</span>
                    <span className={cn("font-mono text-xs", !booking.reference && "text-zinc-400")}>
                      {booking.reference || "Pending"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      )}
    </div>
  );
}

