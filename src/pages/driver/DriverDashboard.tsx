import { PageHeader } from "@/components/PageHeader";
import { DashboardCard } from "@/components/DashboardCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useDeliveriesByDriver } from "@/hooks/useSupabaseData";
import { Truck, Package, CheckCircle, AlertTriangle, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useMemo } from "react";

export default function DriverDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: deliveries = [], isLoading } = useDeliveriesByDriver(user?.uid);

  const assigned = deliveries.filter((d) => d.deliveryStatus === "assigned").length;
  const outForDelivery = deliveries.filter((d) => d.deliveryStatus === "out_for_delivery").length;
  const delivered = deliveries.filter((d) => d.deliveryStatus === "delivered").length;
  const failed = deliveries.filter((d) => d.deliveryStatus === "failed").length;
  const active = useMemo(
    () => deliveries.filter((d) => ["assigned", "out_for_delivery"].includes(d.deliveryStatus)),
    [deliveries]
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user?.fullName?.split(" ")[0] || "Driver"}`}
        description="Your delivery overview for today."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard title="Assigned" value={assigned} icon={Package} />
        <DashboardCard title="Out for Delivery" value={outForDelivery} icon={Truck} />
        <DashboardCard title="Delivered" value={delivered} icon={CheckCircle} />
        <DashboardCard title="Failed" value={failed} icon={AlertTriangle} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Active Deliveries</CardTitle>
        </CardHeader>
        <CardContent>
          {active.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No active deliveries right now.</p>
          ) : (
            <div className="space-y-3">
              {active.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 cursor-pointer transition-default"
                  onClick={() => navigate(`/driver/deliveries/${d.id}`)}
                >
                  <div className="flex items-center gap-3">
                    <Truck className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium">#{d.id.slice(0, 8)}</p>
                      <p className="text-xs text-muted-foreground">
                        {d.orderId ? `Order #${d.orderId.slice(0, 8)}` : "No order"} · {d.vehicleNumber}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={d.deliveryStatus} />
                </div>
              ))}
            </div>
          )}
          {active.length > 0 && (
            <Button variant="outline" className="w-full mt-4" onClick={() => navigate("/driver/deliveries")}>
              View All Deliveries
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
