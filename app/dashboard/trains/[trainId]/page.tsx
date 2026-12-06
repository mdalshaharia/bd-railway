import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent } from "@/components/ui/card";

export const instant = false;

type PageProps = {
  params: Promise<{ trainId: string }>;
};

// Hint: SCR-015. Replace with a form + POST/PATCH to /api/v1/catalog/trains.
export default async function DashboardTrainFormPage({ params }: PageProps) {
  const { trainId } = await params;

  return (
    <div>
      <PageHeader title={`Edit train ${trainId}`} description="Train create / edit form" />
      <Card>
        <CardContent className="pt-6 text-sm text-zinc-500">
          Form fields placeholder: name, route, departure, arrival, fare, capacity.
        </CardContent>
      </Card>
    </div>
  );
}
