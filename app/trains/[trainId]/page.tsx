import Link from "next/link";
import Navbar from "@/components/shared/Navbar/Navbar";
import { CoachSeatSelection } from "@/components/site/coach-seat-selection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getTrain,
  listServiceRuns,
  type ServiceRun,
  type TrainSearchResult,
} from "@/lib/railway";

export const instant = false;

type PageProps = {
  params: Promise<{ trainId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export default async function TrainDetailsPage({ params, searchParams }: PageProps) {
  const { trainId } = await params;
  const query = await searchParams;

  let train: TrainSearchResult | null = null;
  try {
    train = await getTrain(trainId);
  } catch {
    train = null;
  }

  let serviceRunId = first(query.serviceRunId);
  let travelDate = first(query.date);
  let fromStation = first(query.from) || train?.from || "";
  let toStation = first(query.to) || train?.to || "";

  if (!serviceRunId) {
    const runs = await listServiceRuns({
      trainId,
      travelDate: travelDate || undefined,
    }).catch(() => [] as ServiceRun[]);

    const run =
      runs.find((item) => item.status === "scheduled") ?? runs.find(Boolean) ?? null;

    if (run) {
      serviceRunId = run.id;
      travelDate = travelDate || run.travelDate;
      fromStation = fromStation || run.route.origin;
      toStation = toStation || run.route.destination;
    }
  }

  if (!train || !serviceRunId) {
    return (
      <div>
        <Navbar />
        <main className="mx-auto w-full max-w-3xl space-y-4 px-4 py-10">
          <Card>
            <CardHeader>
              <CardTitle>Seat selection unavailable</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-zinc-600 dark:text-zinc-400">
              <p>
                We could not find an active service run for this train and travel date.
                Search again with your journey date to see live coaches and seats.
              </p>
              <Link
                href="/search"
                className="inline-flex h-10 items-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white dark:bg-zinc-50 dark:text-zinc-900"
              >
                Search trains
              </Link>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 py-8">
        <CoachSeatSelection
          train={{
            id: train.id,
            name: train.name,
            number: train.number,
            fare: Number(train.fare) || 0,
            currency: train.currency ?? "BDT",
          }}
          serviceRunId={serviceRunId}
          fromStation={fromStation}
          toStation={toStation}
          travelDate={travelDate}
          coachClass={first(query.coachClass) || null}
        />
      </main>
    </div>
  );
}
