"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSession } from "@/hooks/use-session";
import { ApiClientError } from "@/lib/api";
import {
  getAvailability,
  holdSeats,
  type Availability,
  type CoachAvailability,
  type HoldResult,
  type SeatAvailability,
} from "@/lib/railway";
import { cn } from "@/lib/utils";

type TrainInfo = {
  id: string;
  name: string;
  number?: string;
  fare: number;
  currency: string;
};

type CoachSeatSelectionProps = {
  train: TrainInfo;
  serviceRunId: string;
  fromStation: string;
  toStation: string;
  travelDate?: string;
  coachClass?: string | null;
};

type SelectedSeat = SeatAvailability & {
  coachName: string;
  coachClass: string | null;
};

type VisualState = "available" | "booked" | "held" | "selected" | "unavailable";

const seatStyles: Record<VisualState, string> = {
  available:
    "border-emerald-400 bg-emerald-100 text-emerald-900 hover:bg-emerald-200 dark:border-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-100",
  booked:
    "border-red-300 bg-red-100 text-red-700 dark:border-red-700 dark:bg-red-950/50 dark:text-red-200",
  held:
    "border-orange-300 bg-orange-100 text-orange-800 dark:border-orange-700 dark:bg-orange-950/50 dark:text-orange-100",
  selected:
    "border-blue-600 bg-blue-600 text-white shadow-sm dark:border-blue-400 dark:bg-blue-500",
  unavailable:
    "border-zinc-300 bg-zinc-200 text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-500",
};

function seatKey(seat: SeatAvailability): string {
  return `${seat.coachId}:${seat.seatId}`;
}

function hasSelectableSeat(seat: SeatAvailability): boolean {
  return visualStateOf(seat) === "available";
}

function visualStateOf(seat: SeatAvailability): VisualState {
  const status = String(seat.status ?? "").toUpperCase();

  if (status === "HELD") return "held";
  if (["UNAVAILABLE", "DISABLED", "INACTIVE"].includes(status)) return "unavailable";
  if (["BOOKED", "CONFIRMED", "OCCUPIED"].includes(status)) return "booked";

  return seat.available ? "available" : "booked";
}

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

function formatExpiry(value: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number" && !(value instanceof Date)) {
    return null;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function coachLayout(coach: CoachAvailability): { perRow: number; aisleAfter: number } {
  const configuredColumns = Number(coach.layout?.columns);
  const perRow =
    Number.isInteger(configuredColumns) && configuredColumns >= 2
      ? configuredColumns
      : coach.totalSeats > 60
        ? 6
        : 4;

  const configuredAisle = Number(coach.layout?.aisleAfter);
  const aisleAfter =
    Number.isInteger(configuredAisle) && configuredAisle > 0 && configuredAisle < perRow
      ? configuredAisle
      : Math.floor(perRow / 2);

  return { perRow, aisleAfter };
}

function chunkSeats(seats: SeatAvailability[], perRow: number): SeatAvailability[][] {
  const rows: SeatAvailability[][] = [];
  for (let index = 0; index < seats.length; index += perRow) {
    rows.push(seats.slice(index, index + perRow));
  }
  return rows;
}

function groupCoaches(coaches: CoachAvailability[]) {
  const groups = new Map<
    string,
    { name: string; coaches: CoachAvailability[]; availableSeats: number; totalSeats: number }
  >();

  for (const coach of coaches) {
    const name = coach.coachClass?.trim() || "General";
    const group = groups.get(name) ?? {
      name,
      coaches: [],
      availableSeats: 0,
      totalSeats: 0,
    };
    group.coaches.push(coach);
    group.availableSeats += coach.availableSeats;
    group.totalSeats += coach.totalSeats;
    groups.set(name, group);
  }

  return [...groups.values()].sort((left, right) => left.name.localeCompare(right.name));
}

export function CoachSeatSelection({
  train,
  serviceRunId,
  fromStation,
  toStation,
  travelDate,
  coachClass,
}: CoachSeatSelectionProps) {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();

  const [availability, setAvailability] = useState<Availability | null>(null);
  const [selectedCoachId, setSelectedCoachId] = useState<string | null>(null);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [holdState, setHoldState] = useState<"idle" | "holding" | "held">("idle");
  const [holdError, setHoldError] = useState<string | null>(null);
  const [holdResult, setHoldResult] = useState<HoldResult | null>(null);
  const [heldSeats, setHeldSeats] = useState<SelectedSeat[]>([]);

  const applyAvailability = useCallback((next: Availability) => {
    setAvailability(next);
    setLastUpdated(new Date());

    setSelectedKeys((previous) => {
      if (previous.length === 0) return previous;

      const selectable = new Set<string>();
      for (const coach of next.coaches) {
        for (const seat of coach.seats) {
          if (hasSelectableSeat(seat)) selectable.add(seatKey(seat));
        }
      }

      const kept = previous.filter((key) => selectable.has(key));
      if (kept.length !== previous.length) {
        setNotice(
          "Some selected seats are no longer available. They have been removed from your selection.",
        );
      }
      return kept;
    });
  }, []);

  const loadAvailability = useCallback(
    async (silent = false) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const next = await getAvailability({
          serviceRunId,
          fromStation,
          toStation,
          coachClass: coachClass ?? null,
        });
        applyAvailability(next);
        setSelectedCoachId((previous) => {
          if (previous && next.coaches.some((coach) => coach.coachId === previous)) {
            return previous;
          }
          return next.coaches[0]?.coachId ?? null;
        });
      } catch (loadError) {
        setError(
          loadError instanceof ApiClientError
            ? loadError.message
            : "Could not load seat availability. Please try again.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [applyAvailability, coachClass, fromStation, serviceRunId, toStation],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAvailability(false);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadAvailability]);

  useEffect(() => {
    if (holdState === "held") return;

    const timer = window.setInterval(() => {
      void loadAvailability(true);
    }, 30000);

    return () => window.clearInterval(timer);
  }, [holdState, loadAvailability]);

  useEffect(() => {
    if (holdState === "held") return;

    const handleFocus = () => {
      void loadAvailability(true);
    };

    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [holdState, loadAvailability]);

  const classGroups = useMemo(
    () => groupCoaches(availability?.coaches ?? []),
    [availability],
  );

  const selectedCoach = useMemo(
    () =>
      availability?.coaches.find((coach) => coach.coachId === selectedCoachId) ?? null,
    [availability, selectedCoachId],
  );

  const allSeats = useMemo<SelectedSeat[]>(() => {
    if (!availability) return [];

    return availability.coaches.flatMap((coach) =>
      coach.seats.map((seat) => ({
        ...seat,
        coachName: coach.coachName,
        coachClass: coach.coachClass,
      })),
    );
  }, [availability]);

  const selectedSeats = useMemo(
    () => allSeats.filter((seat) => selectedKeys.includes(seatKey(seat))),
    [allSeats, selectedKeys],
  );

  const selectedSet = useMemo(() => new Set(selectedKeys), [selectedKeys]);
  const passengerCount = selectedSeats.length;
  const totalFare = train.fare * passengerCount;

  function toggleSeat(seat: SeatAvailability) {
    if (holdState !== "idle") return;

    const key = seatKey(seat);
    if (!hasSelectableSeat(seat) && !selectedSet.has(key)) {
      setNotice("This seat is no longer available. Please choose another seat.");
      return;
    }

    setNotice(null);
    setSelectedKeys((previous) =>
      previous.includes(key)
        ? previous.filter((item) => item !== key)
        : [...previous, key],
    );
  }

  async function handleHold() {
    if (selectedSeats.length === 0 || holdState === "holding") return;

    if (sessionPending) return;

    if (!session?.user) {
      const nextPath = `${window.location.pathname}${window.location.search}`;
      router.push(`/sign-in?next=${encodeURIComponent(nextPath)}`);
      return;
    }

    setHoldState("holding");
    setHoldError(null);

    try {
      const result = await holdSeats({
        serviceRunId,
        trainId: train.id,
        fromStation,
        toStation,
        travelDate,
        coachClass: availability?.coachClass ?? coachClass ?? null,
        passengerCount: selectedSeats.length,
        seatIds: selectedSeats.map((seat) => seat.seatId),
        seats: selectedSeats.map((seat) => ({
          seatId: seat.seatId,
          coachId: seat.coachId,
          coachCode: seat.coachCode,
          seatNumber: seat.seatNumber,
        })),
      });

      setHeldSeats(selectedSeats);
      setHoldResult(result);
      setHoldState("held");
      setSelectedKeys([]);
      setNotice(null);
      await loadAvailability(true);
    } catch (holdFailure) {
      setHoldState("idle");

      if (holdFailure instanceof ApiClientError && holdFailure.status === 401) {
        const nextPath = `${window.location.pathname}${window.location.search}`;
        router.push(`/sign-in?next=${encodeURIComponent(nextPath)}`);
        return;
      }

      const conflict =
        holdFailure instanceof ApiClientError &&
        (holdFailure.status === 409 ||
          holdFailure.code.includes("SEAT") ||
          holdFailure.code.includes("CONFLICT"));

      if (conflict) {
        setHoldError(
          "Some selected seats were taken by another customer. Availability has been refreshed; review your selection and try again.",
        );
        await loadAvailability(true);
      } else {
        setHoldError(
          holdFailure instanceof ApiClientError
            ? holdFailure.message
            : "Could not hold the selected seats. Your selection has not been reserved.",
        );
      }
    }
  }

  function resetHold() {
    setHoldState("idle");
    setHoldResult(null);
    setHeldSeats([]);
    setHoldError(null);
    void loadAvailability(true);
  }

  const checkoutId =
    holdResult?.bookingId ?? holdResult?.holdId ?? holdResult?.id ?? null;
  const holdExpiry = formatExpiry(holdResult?.expiresAt);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <Link href="/search" className="text-sm font-medium text-[#DA924E] hover:underline">
            ← Back to search
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {train.name}
            {train.number ? (
              <span className="ml-2 text-base font-normal text-zinc-500">#{train.number}</span>
            ) : null}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {fromStation} → {toStation}
            {travelDate ? ` · ${travelDate}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right text-xs text-zinc-500">
            <p>{lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : "Live availability"}</p>
            {availability ? (
              <p>
                {availability.availableSeats} of {availability.totalSeats} seats available
              </p>
            ) : null}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadAvailability(true)}
            disabled={refreshing || loading || holdState === "held"}
          >
            {refreshing ? "Refreshing…" : "Refresh"}
          </Button>
        </div>
      </div>

      {notice ? (
        <div className="rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
          {notice}
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <Card>
            <CardContent className="space-y-3 p-6">
              <div className="h-6 w-1/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-24 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
              <div className="h-24 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="h-40 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
            </CardContent>
          </Card>
        </div>
      ) : error ? (
        <Card>
          <CardContent className="space-y-4 p-6 text-sm text-zinc-600 dark:text-zinc-400">
            <p>{error}</p>
            <Button onClick={() => void loadAvailability(false)}>Try again</Button>
          </CardContent>
        </Card>
      ) : !availability || availability.coaches.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-sm text-zinc-600 dark:text-zinc-400">
            No coaches are configured for this service yet. Please try another train or date.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {classGroups.map((group) => {
                const selectedInGroup = group.coaches.some(
                  (coach) => coach.coachId === selectedCoachId,
                );

                return (
                  <Fragment key={group.name}>
                    <section className="space-y-3 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
                      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
                        <div>
                          <h2 className="text-lg font-semibold">{group.name}</h2>
                          <p className="text-xs text-zinc-500">
                            {group.availableSeats} available of {group.totalSeats} seats
                          </p>
                        </div>
                        <Badge variant="outline">
                          {group.coaches.length} coach
                          {group.coaches.length === 1 ? "" : "es"}
                        </Badge>
                      </div>

                      <div className="space-y-3">
                        {group.coaches.map((coach) => {
                          const active = coach.coachId === selectedCoachId;
                          return (
                            <button
                              key={coach.coachId}
                              type="button"
                              onClick={() => setSelectedCoachId(coach.coachId)}
                              className={cn(
                                "w-full rounded-lg border p-4 text-left transition-colors",
                                active
                                  ? "border-blue-500 bg-blue-50 dark:border-blue-400 dark:bg-blue-950/30"
                                  : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700",
                              )}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="font-semibold">{coach.coachCode}</p>
                                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                    {coach.coachName}
                                  </p>
                                </div>
                                <Badge
                                  variant={
                                    coach.availableSeats > 0 ? "success" : "secondary"
                                  }
                                >
                                  {coach.availableSeats}/{coach.totalSeats}
                                </Badge>
                              </div>
                              <p className="mt-1 text-xs text-zinc-500">
                                {coach.coachClass ?? group.name}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </section>

                    {selectedInGroup && selectedCoach ? (
                      <div className="md:col-span-2 lg:col-span-3">
                        <Card>
                          <CardHeader className="gap-3 p-5">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <CardTitle>
                                  {selectedCoach.coachCode} - {selectedCoach.coachName}
                                </CardTitle>
                                <p className="mt-1 text-sm text-zinc-500">
                                  {selectedCoach.coachClass ?? group.name} |{" "}
                                  {selectedCoach.availableSeats} of{" "}
                                  {selectedCoach.totalSeats} seats available
                                </p>
                              </div>
                              <Badge
                                variant={
                                  selectedCoach.availableSeats > 0
                                    ? "success"
                                    : "secondary"
                                }
                              >
                                {selectedCoach.availableSeats} available
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-5 p-5 pt-0">
                            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400">
                              {[
                                ["Available", seatStyles.available],
                                ["Booked", seatStyles.booked],
                                ["Held", seatStyles.held],
                                ["Selected", seatStyles.selected],
                                ["Unavailable", seatStyles.unavailable],
                              ].map(([label, style]) => (
                                <span
                                  key={label}
                                  className="inline-flex items-center gap-1.5"
                                >
                                  <span
                                    className={cn("h-3.5 w-3.5 rounded-sm border", style)}
                                  />
                                  {label}
                                </span>
                              ))}
                            </div>

                            <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
                              <div className="mx-auto w-max space-y-3">
                                <p className="text-center text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-400">
                                  Front of coach
                                </p>
                                {chunkSeats(
                                  selectedCoach.seats,
                                  coachLayout(selectedCoach).perRow,
                                ).map((row, rowIndex) => {
                                  const { aisleAfter } = coachLayout(selectedCoach);
                                  return (
                                    <div
                                      key={rowIndex}
                                      className="flex justify-center gap-2 sm:gap-3"
                                    >
                                      {row.map((seat, seatIndex) => {
                                        const key = seatKey(seat);
                                        const selected = selectedSet.has(key);
                                        const state = selected
                                          ? "selected"
                                          : visualStateOf(seat);
                                        const disabled =
                                          state === "booked" ||
                                          state === "held" ||
                                          state === "unavailable" ||
                                          holdState !== "idle";

                                        return (
                                          <Fragment key={key}>
                                            {seatIndex === aisleAfter ? (
                                              <span className="w-5 sm:w-10" aria-hidden />
                                            ) : null}
                                            <button
                                              type="button"
                                              onClick={() => toggleSeat(seat)}
                                              disabled={disabled}
                                              aria-pressed={selected}
                                              aria-label={`Seat ${seat.seatNumber ?? seat.seatId} ${state}`}
                                              className={cn(
                                                "flex h-11 w-11 items-center justify-center rounded-md border text-xs font-semibold transition-colors sm:h-12 sm:w-12 sm:text-sm",
                                                seatStyles[state],
                                                disabled
                                                  ? "cursor-not-allowed"
                                                  : "cursor-pointer",
                                              )}
                                            >
                                              {seat.seatNumber ?? "?"}
                                            </button>
                                          </Fragment>
                                        );
                                      })}
                                    </div>
                                  );
                                })}
                                <p className="text-center text-[11px] text-zinc-400">
                                  Rear of coach
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    ) : null}
                  </Fragment>
                );
              })}
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <Card>
              <CardHeader>
                <CardTitle>Your selection</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {holdState === "held" ? (
                  <div className="space-y-4">
                    <div className="rounded-md border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-100">
                      <p className="font-semibold">Seats held successfully</p>
                      <p className="mt-1 text-xs">
                        This is a temporary hold, not a confirmed ticket. Review passenger
                        details to confirm your booking.
                      </p>
                      {holdExpiry ? (
                        <p className="mt-1 text-xs">Hold expires: {holdExpiry}</p>
                      ) : null}
                    </div>

                    <ul className="space-y-2 text-sm">
                      {heldSeats.map((seat) => (
                        <li
                          key={seatKey(seat)}
                          className="flex items-center justify-between rounded-md border border-zinc-200 px-3 py-2 dark:border-zinc-800"
                        >
                          <span>
                            {seat.coachCode} · Seat {seat.seatNumber ?? seat.seatId}
                          </span>
                          <span className="text-xs text-zinc-500">{seat.coachName}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex items-center justify-between border-t border-zinc-200 pt-3 text-sm dark:border-zinc-800">
                      <span>{heldSeats.length} passenger(s)</span>
                      <span className="font-semibold">
                        {formatMoney(train.fare * heldSeats.length, train.currency)}
                      </span>
                    </div>

                    {typeof checkoutId === "string" && checkoutId ? (
                      <Link
                        href={`/checkout/${checkoutId}`}
                        className="inline-flex h-10 w-full items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white dark:bg-zinc-50 dark:text-zinc-900"
                      >
                        Continue to passenger details
                      </Link>
                    ) : null}

                    <Button variant="outline" className="w-full" onClick={resetHold}>
                      Select more seats
                    </Button>
                  </div>
                ) : (
                  <>
                    {selectedSeats.length === 0 ? (
                      <p className="text-sm text-zinc-500">
                        Select a coach, then choose one or more available seats.
                      </p>
                    ) : (
                      <ul className="max-h-64 space-y-2 overflow-y-auto pr-1 text-sm">
                        {selectedSeats.map((seat) => (
                          <li
                            key={seatKey(seat)}
                            className="flex items-center justify-between gap-2 rounded-md border border-zinc-200 px-3 py-2 dark:border-zinc-800"
                          >
                            <span>
                              {seat.coachCode} · Seat {seat.seatNumber ?? seat.seatId}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleSeat(seat)}
                              className="text-xs font-medium text-red-600 hover:underline"
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="space-y-2 border-t border-zinc-200 pt-3 text-sm dark:border-zinc-800">
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-600 dark:text-zinc-400">Passengers</span>
                        <span className="font-semibold">{passengerCount}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-600 dark:text-zinc-400">Total fare</span>
                        <span className="font-semibold">
                          {train.fare > 0
                            ? formatMoney(totalFare, train.currency)
                            : "Calculated at checkout"}
                        </span>
                      </div>
                    </div>

                    {holdError ? (
                      <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-700 dark:bg-red-950/40 dark:text-red-100">
                        {holdError}
                      </div>
                    ) : null}

                    <Button
                      className="w-full"
                      onClick={() => void handleHold()}
                      disabled={
                        passengerCount === 0 ||
                        holdState === "holding" ||
                        sessionPending ||
                        refreshing
                      }
                    >
                      {holdState === "holding" ? "Holding seats…" : "Hold seats & continue"}
                    </Button>
                    <p className="text-center text-[11px] text-zinc-500">
                      Your seats are not reserved until the backend hold succeeds.
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          </aside>
        </div>
      )}
    </div>
  );
}
