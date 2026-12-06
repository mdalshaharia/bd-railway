import Navbar from "@/components/shared/Navbar/Navbar";
import { ResultCard, type TrainResult } from "@/components/site/result-card";

const demoResults: TrainResult[] = [
  {
    id: "demo-train",
    name: "Subarna Express",
    from: "Dhaka",
    to: "Chattogram",
    departureTime: "07:00",
    arrivalTime: "12:30",
    fare: 850,
    remainingSeats: 24,
  },
];

// Hint: SCR-002. Replace demoResults with a server fetch to /api/v1/catalog/trains.
export default function SearchPage() {
  return (
    <div>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl space-y-4 px-4 py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Search results</h1>
        {demoResults.map((train) => (
          <ResultCard key={train.id} train={train} />
        ))}
      </main>
    </div>
  );
}
