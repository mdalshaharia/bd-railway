"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiClientError } from "@/lib/api";
import { getMyBookings, type Booking } from "@/lib/railway";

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

function statusText(booking: Booking): string {
  if (booking.status === "pending" && booking.holdExpired) return "hold expired";
  if (booking.status === "pending") return "seats held";
  return booking.status.replaceAll("_", " ");
}

export function BookingsList() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getMyBookings()
      .then((next) => {
        if (active) setBookings(next);
      })
      .catch((loadError: unknown) => {
        if (!active) return;

        if (loadError instanceof ApiClientError && loadError.status === 401) {
          router.push(`/sign-in?next=${encodeURIComponent("/bookings")}`);
          return;
        }

        setError(
          loadError instanceof ApiClientError
            ? loadError.message
            : "Could not load your bookings.",
        );
        setBookings([]);
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function reloadBookings() {
    setError(null);
    setBookings(null);

    try {
      setBookings(await getMyBookings());
    } catch (loadError) {
      if (loadError instanceof ApiClientError && loadError.status === 401) {
        router.push(`/sign-in?next=${encodeURIComponent("/bookings")}`);
        return;
      }
      setError(
        loadError instanceof ApiClientError
          ? loadError.message
          : "Could not load your bookings.",
      );
      setBookings([]);
    }
  }

  if (bookings === null) {
    return (
      <Card>
        <CardContent className="space-y-3 p-6">
          <div className="h-6 w-1/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-20 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
          <div className="h-20 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Could not load bookings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-zinc-600 dark:text-zinc-400">
          <p>{error}</p>
          <Button onClick={() => void reloadBookings()}>Try again</Button>
        </CardContent>
      </Card>
    );
  }

  if (bookings.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No bookings yet</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-zinc-600 dark:text-zinc-400">
          <p>Hold seats on a train to start a booking.</p>
          <Link
            href="/search"
            className="inline-flex h-10 items-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white dark:bg-zinc-50 dark:text-zinc-900"
          >
            Search trains
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {bookings.map((booking) => {
        const expired = booking.status === "expired" || booking.holdExpired;
        return (
          <Link
            key={booking.id}
            href={`/bookings/${booking.id}`}
            className="block rounded-lg border border-zinc-200 bg-white p-4 shadow-sm transition-colors hover:border-[#DA924E] dark:border-zinc-800 dark:bg-zinc-950"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="font-semibold">
                  {booking.trainName ?? "Train"}
                  {booking.trainNumber ? (
                    <span className="ml-2 text-sm font-normal text-zinc-500">
                      #{booking.trainNumber}
                    </span>
                  ) : null}
                </p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {booking.fromStation} â†’ {booking.toStation}
                  {booking.travelDate ? ` Â· ${booking.travelDate}` : ""}
                </p>
                <p className="font-mono text-xs text-zinc-500">
                  {booking.reference || booking.id}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <Badge variant={expired ? "secondary" : statusVariant[booking.status]}>
                  {statusText(booking)}
                </Badge>
                <span className="text-sm font-semibold">
                  {formatMoney(booking.totalAmount, booking.currency)}
                </span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

