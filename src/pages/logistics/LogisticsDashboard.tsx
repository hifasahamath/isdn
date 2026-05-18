import { PageHeader } from "@/components/PageHeader";
import { DashboardCard } from "@/components/DashboardCard";
import { StatusBadge } from "@/components/StatusBadge";
import { useDeliveries } from "@/hooks/useSupabaseData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Truck, Clock, CheckCircle, AlertTriangle, Loader2 } from "lucide-react";

export default function LogisticsDashboard() {
  const { data: deliveries = [], isLoading } = useDeliveries();

  const today = new Date().toISOString().slice(0, 10);
  const assigned = deliveries.filter((d) => d.deliveryStatus === "assigned");
  const inProgress = deliveries.filter((d) => d.deliveryStatus === "out_for_delivery");
  const completedToday = deliveries.filter(
    (d) => d.deliveryStatus === "delivered" && d.updatedAt.slice(0, 10) === today
  );
  const exceptions = deliveries.filter((d) => d.deliveryStatus === "failed");

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Logistics Dashboard" description="Delivery operations overview." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard title="Assigned" value={assigned.length.toString()} icon={Truck} />
        <DashboardCard title="In Progress" value={inProgress.length.toString()} icon={Clock} />
        <DashboardCard title="Completed Today" value={completedToday.length.toString()} icon={CheckCircle} />
        <DashboardCard title="Exceptions" value={exceptions.length.toString()} icon={AlertTriangle} />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Active Deliveries</CardTitle>
          </CardHeader>
          <CardContent>
            {[...assigned, ...inProgress].length === 0 ? (
              <p className="text-sm text-muted-foreground">No active deliveries right now.</p>
            ) : (
              <div className="space-y-3">
                {[...assigned, ...inProgress].map((d) => (
                  <div key={d.id} className="flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium">#{d.id.slice(0, 8)}</p>
                      <p className="text-muted-foreground">{d.driverName} · {d.vehicleNumber}</p>
                    </div>
                    <StatusBadge status={d.deliveryStatus} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" /> Exceptions
            </CardTitle>
          </CardHeader>
          <CardContent>
            {exceptions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No delivery exceptions.</p>
            ) : (
              <div className="space-y-3">
                {exceptions.map((d) => (
                  <div key={d.id} className="text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">#{d.id.slice(0, 8)}</span>
                      <StatusBadge status={d.deliveryStatus} />
                    </div>
                    <p className="text-muted-foreground mt-0.5">{d.notes || "No details"}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
