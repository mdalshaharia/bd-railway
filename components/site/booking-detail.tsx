"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiClientError } from "@/lib/api";
import { getBooking, type Booking } from "@/lib/railway";

type BookingDetailProps = {
  bookingId: string;
};

const statusVariant = {
  pending: "warning",
  confirmed: "success",
  refund_notice: "secondary",
  expired: "secondary",
} as const;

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

function formatDateTime(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function statusText(booking: Booking): string {
  if (booking.status === "pending" && booking.holdExpired) return "hold expired";
  if (booking.status === "pending") return "seats held";
  if (booking.status === "confirmed") return "confirmed";
  if (booking.status === "refund_notice") return "refund notice";
  return "expired";
}

export function BookingDetail({ bookingId }: BookingDetailProps) {
  const router = useRouter();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getBooking(bookingId)
      .then((next) => {
        if (!active) return;
        setBooking(next);
        setLoading(false);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setLoading(false);

        if (loadError instanceof ApiClientError && loadError.status === 401) {
          router.push(`/sign-in?next=${encodeURIComponent(`/bookings/${bookingId}`)}`);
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

  async function reloadBooking() {
    setLoading(true);
    setError(null);

    try {
      setBooking(await getBooking(bookingId));
    } catch (loadError) {
      if (loadError instanceof ApiClientError && loadError.status === 401) {
        router.push(`/sign-in?next=${encodeURIComponent(`/bookings/${bookingId}`)}`);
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

  if (loading) {
    return (
      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="h-7 w-1/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-32 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
        </CardContent>
      </Card>
    );
  }

  if (!booking) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Booking not found</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-zinc-600 dark:text-zinc-400">
          <p>{error ?? "This booking does not exist or belongs to another account."}</p>
          <Button onClick={() => void reloadBooking()}>Try again</Button>
        </CardContent>
      </Card>
    );
  }

  const expired = booking.status === "expired" || booking.holdExpired;
  const holdExpiry = formatDateTime(booking.holdExpiresAt);
  const confirmedAt = formatDateTime(booking.confirmedAt);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <Link href="/bookings" className="text-sm font-medium text-[#DA924E] hover:underline">
            Back to my bookings
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {booking.trainName ?? "Booking"}
            {booking.trainNumber ? (
              <span className="ml-2 text-base font-normal text-zinc-500">
                #{booking.trainNumber}
              </span>
            ) : null}
          </h1>
          <p className="font-mono text-sm text-zinc-600 dark:text-zinc-400">
            {booking.reference || booking.id}
          </p>
        </div>
        <Badge variant={expired ? "secondary" : statusVariant[booking.status]}>
          {statusText(booking)}
        </Badge>
      </div>

      {booking.status === "refund_notice" ? (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
          {booking.refundNotice?.message ??
            "Ticket is not available anymore. Your money will be refunded in 48 hours."}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader>
            <CardTitle>Ticket details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 text-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-wide text-zinc-500">Journey</p>
                <p className="mt-1 font-semibold">
                  {booking.fromStation} â†’ {booking.toStation}
                </p>
                <p className="text-xs text-zinc-500">
                  {booking.travelDate ?? "Travel date"}
                  {booking.departureTime ? ` Â· ${booking.departureTime}` : ""}
                  {booking.arrivalTime ? ` â€“ ${booking.arrivalTime}` : ""}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-zinc-500">Class</p>
                <p className="mt-1 font-semibold">{booking.coachClass ?? "General"}</p>
                <p className="text-xs text-zinc-500">
                  {booking.seatCount} seat{booking.seatCount === 1 ? "" : "s"}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-zinc-500">Seats</p>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {booking.seats.map((seat) => (
                  <li
                    key={`${seat.coachId}:${seat.seatId}`}
                    className="flex items-center justify-between rounded-md border border-zinc-200 px-3 py-2 dark:border-zinc-800"
                  >
                    <span>
                      Coach {seat.coachCode} Â· Seat {seat.seatNumber ?? seat.seatId}
                    </span>
                    <span className="text-xs text-zinc-500">{seat.seatId}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-zinc-500">Passengers</p>
              {booking.passengerNames.length > 0 ? (
                <ol className="mt-2 list-decimal space-y-1 pl-5">
                  {booking.passengerNames.map((name, index) => (
                    <li key={`${name}-${index}`}>{name}</li>
                  ))}
                </ol>
              ) : (
                <p className="mt-2 text-zinc-500">Passenger names are added at checkout.</p>
              )}
            </div>
          </CardContent>
        </Card>

        <aside className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-zinc-600 dark:text-zinc-400">Total fare</span>
                <span className="font-semibold">
                  {formatMoney(booking.totalAmount, booking.currency)}
                </span>
              </div>
              {booking.totalPaid != null ? (
                <div className="flex items-center justify-between">
                  <span className="text-zinc-600 dark:text-zinc-400">Amount paid</span>
                  <span className="font-semibold">
                    {formatMoney(booking.totalPaid, booking.currency)}
                  </span>
                </div>
              ) : null}
              <div className="flex items-center justify-between">
                <span className="text-zinc-600 dark:text-zinc-400">Status</span>
                <span className="font-semibold">{statusText(booking)}</span>
              </div>
              {booking.status === "pending" && holdExpiry ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-zinc-600 dark:text-zinc-400">Hold expires</span>
                  <span className="text-right text-xs font-medium">{holdExpiry}</span>
                </div>
              ) : null}
              {confirmedAt ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-zinc-600 dark:text-zinc-400">Confirmed</span>
                  <span className="text-right text-xs font-medium">{confirmedAt}</span>
                </div>
              ) : null}

              <div className="space-y-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                {booking.status === "pending" && !expired ? (
                  <Link
                    href={`/checkout/${booking.id}`}
                    className="inline-flex h-10 w-full items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white dark:bg-zinc-50 dark:text-zinc-900"
                  >
                    Continue to payment
                  </Link>
                ) : (
                  <Link
                    href="/search"
                    className="inline-flex h-10 w-full items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white dark:bg-zinc-50 dark:text-zinc-900"
                  >
                    Book another journey
                  </Link>
                )}
                <Button variant="outline" className="w-full" onClick={() => void reloadBooking()}>
                  Refresh
                </Button>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

