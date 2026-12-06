import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Hint: SCR-013. Fetch `/api/v1/admin/overview` for real counts.
export default function DashboardPage() {
  return (
    <div>
      <PageHeader title="Overview" description="Staff console" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { title: "Bookings", value: "—" },
          { title: "Confirmed", value: "—" },
          { title: "Users", value: "—" },
        ].map((stat) => (
          <Card key={stat.title}>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-zinc-500">{stat.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-semibold">{stat.value}</CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
