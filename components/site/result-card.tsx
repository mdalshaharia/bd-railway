import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CoachClassSummary } from "@/lib/railway";

export type TrainResult = {
  id: string;
  name: string;
  number?: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  fare: number;
  currency?: string;
  remainingSeats?: number;
  availableSeats?: number;
  coachClasses?: CoachClassSummary[];
  serviceRunId?: string;
  fromStation?: string;
  toStation?: string;
  travelDate?: string;
};

export function ResultCard({ train }: { train: TrainResult }) {
  const params = new URLSearchParams();
  if (train.serviceRunId) params.set("serviceRunId", train.serviceRunId);
  if (train.fromStation ?? train.from) params.set("from", train.fromStation ?? train.from);
  if (train.toStation ?? train.to) params.set("to", train.toStation ?? train.to);
  if (train.travelDate) params.set("date", train.travelDate);

  const availableSeats = train.availableSeats ?? train.remainingSeats;
  const classes = train.coachClasses ?? [];

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>
          {train.name}
          {train.number ? (
            <span className="ml-2 text-sm font-normal text-zinc-500">#{train.number}</span>
          ) : null}
        </CardTitle>
        <Badge variant="secondary">
          {train.from} → {train.to}
        </Badge>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
          <p>
            {train.departureTime} – {train.arrivalTime}
          </p>
          <p>
            Fare: {train.currency ?? "BDT"} {train.fare}
          </p>
          {typeof availableSeats === "number" ? (
            <p className="font-medium text-zinc-900 dark:text-zinc-100">
              {availableSeats} seats available
            </p>
          ) : null}
          {classes.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {classes.map((item) => (
                <Badge key={item.name} variant="outline">
                  {item.name}: {item.availableSeats}/{item.totalSeats}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-xs text-zinc-500">Choose a date to see live coach availability.</p>
          )}
        </div>
        <Link
          href={`/trains/${train.id}${params.size ? `?${params.toString()}` : ""}`}
          className="inline-flex h-10 items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900"
        >
          View seats
        </Link>
      </CardContent>
    </Card>
  );
}
