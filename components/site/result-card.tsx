import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type TrainResult = {
  id: string;
  name: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  fare: number;
  remainingSeats?: number;
};

// Hint: one search result row (SCR-002). Feed it real API data later.
export function ResultCard({ train }: { train: TrainResult }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>{train.name}</CardTitle>
        <Badge variant="secondary">{train.from} → {train.to}</Badge>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <div className="text-sm text-zinc-600 dark:text-zinc-400">
          <p>
            {train.departureTime} – {train.arrivalTime}
          </p>
          <p>Fare: BDT {train.fare}</p>
          {typeof train.remainingSeats === "number" ? (
            <p>{train.remainingSeats} seats left</p>
          ) : null}
        </div>
        <Link
          href={`/trains/${train.id}`}
          className="inline-flex h-10 items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900"
        >
          View seats
        </Link>
      </CardContent>
    </Card>
  );
}
