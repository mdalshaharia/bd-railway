import Link from "next/link";
import Navbar from "@/components/shared/Navbar/Navbar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const instant = false;

type PageProps = {
  params: Promise<{ trainId: string }>;
};

// Hint: SCR-003. Fetch train + availability for `trainId` here.
export default async function TrainDetailsPage({ params }: PageProps) {
  const { trainId } = await params;

  return (
    <div>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl space-y-4 px-4 py-10">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Train {trainId}</CardTitle>
            <Badge variant="secondary">Availability placeholder</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-zinc-500">
              Replace this with train details from the catalog module.
            </p>
            <Link
              href={`/checkout/${trainId}`}
              className="inline-flex h-10 items-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white dark:bg-zinc-50 dark:text-zinc-900"
            >
              Continue to checkout
            </Link>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
