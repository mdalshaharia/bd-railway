import Navbar from "@/components/shared/Navbar/Navbar";
import { ResultCard, type TrainResult } from "@/components/site/result-card";
import { SearchForm } from "@/components/site/search-form";
import {
  getAvailability,
  listServiceRuns,
  searchTrains,
  summarizeCoachClasses,
  type ServiceRun,
  type TrainSearchResult,
} from "@/lib/railway";

export const instant = false;

type SearchPageProps = {
  searchParams: Promise<{
    from?: string | string[];
    to?: string | string[];
    date?: string | string[];
  }>;
};

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

async function enrichTrain(
  train: TrainSearchResult,
  runs: ServiceRun[],
  from: string,
  to: string,
  date: string,
): Promise<TrainResult> {
  const routeFrom = from || train.from;
  const routeTo = to || train.to;
  const run =
    runs.find((item) => item.trainId === train.id && item.status === "scheduled") ??
    runs.find((item) => item.trainId === train.id);

  if (!run) {
    return {
      ...train,
      fromStation: routeFrom,
      toStation: routeTo,
      travelDate: date,
      availableSeats: train.remainingSeats,
      coachClasses: [],
    };
  }

  try {
    const availability = await getAvailability({
      serviceRunId: run.id,
      fromStation: routeFrom,
      toStation: routeTo,
    });

    return {
      ...train,
      serviceRunId: run.id,
      fromStation: routeFrom,
      toStation: routeTo,
      travelDate: date || run.travelDate,
      availableSeats: availability.availableSeats,
      coachClasses: summarizeCoachClasses(availability.coaches),
    };
  } catch {
    return {
      ...train,
      serviceRunId: run.id,
      fromStation: routeFrom,
      toStation: routeTo,
      travelDate: date || run.travelDate,
      availableSeats: train.remainingSeats,
      coachClasses: [],
    };
  }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const query = await searchParams;
  const from = first(query.from);
  const to = first(query.to);
  const date = first(query.date);

  let trains: TrainResult[] = [];
  let error: string | null = null;

  try {
    const [results, runs] = await Promise.all([
      searchTrains({ from, to }),
      date
        ? listServiceRuns({ travelDate: date }).catch(() => [] as ServiceRun[])
        : Promise.resolve([] as ServiceRun[]),
    ]);

    trains = await Promise.all(
      results.map((train) => enrichTrain(train, runs, from, to, date)),
    );
  } catch {
    error = "Could not load trains right now. Please try again.";
  }

  return (
    <div>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl space-y-4 px-4 py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Search trains</h1>
        <SearchForm from={from} to={to} date={date} />

        {error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : trains.length === 0 ? (
          <p className="text-sm text-zinc-500">No trains found for this route.</p>
        ) : (
          <div className="space-y-4">
            {trains.map((train) => (
              <ResultCard key={train.id} train={train} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
