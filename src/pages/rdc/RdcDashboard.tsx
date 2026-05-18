import { PageHeader } from "@/components/PageHeader";
import { DashboardCard } from "@/components/DashboardCard";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useInventoryByRdc, useOrdersByRdc, useProducts, useTransfersByRdc, useRdcs } from "@/hooks/useSupabaseData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Warehouse, ClipboardList, AlertTriangle, ArrowLeftRight, Loader2 } from "lucide-react";
import { useMemo } from "react";

export default function RdcDashboard() {
  const { user } = useAuth();
  const rdcId = user?.assignedRdcId || "";
  const { data: rdcs = [] } = useRdcs();
  const { data: inv = [], isLoading: li } = useInventoryByRdc(rdcId);
  const { data: rdcOrders = [], isLoading: lo } = useOrdersByRdc(rdcId);
  const { data: products = [] } = useProducts();
  const { data: transfers = [], isLoading: lt } = useTransfersByRdc(rdcId);

  const rdc = useMemo(() => rdcs.find((r) => r.id === rdcId), [rdcs, rdcId]);

  const lowStock = useMemo(() => inv.filter((i) => i.quantityAvailable <= i.reorderLevel), [inv]);
  const pendingOrders = useMemo(() => rdcOrders.filter((o) => o.status === "pending" || o.status === "confirmed"), [rdcOrders]);
  const readyOrders = useMemo(() => rdcOrders.filter((o) => o.status === "ready_for_delivery"), [rdcOrders]);
  const pendingTransfers = useMemo(() => transfers.filter((t) => t.status === "requested" || t.status === "in_transit"), [transfers]);

  const loading = li || lo || lt;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="RDC Dashboard" description={`${rdc?.name ?? rdcId} — Regional Distribution Centre overview.`} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard title="Stock Items" value={inv.length.toString()} icon={Warehouse} />
        <DashboardCard title="Pending Orders" value={pendingOrders.length.toString()} icon={ClipboardList} />
        <DashboardCard title="Low Stock Alerts" value={lowStock.length.toString()} icon={AlertTriangle} />
        <DashboardCard title="Pending Transfers" value={pendingTransfers.length.toString()} icon={ArrowLeftRight} />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" /> Low Stock Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            {lowStock.length === 0 ? (
              <p className="text-sm text-muted-foreground">All items are above reorder level.</p>
            ) : (
              <div className="space-y-2">
                {lowStock.slice(0, 8).map((item) => {
                  const prod = products.find((p) => p.id === item.productId);
                  return (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                      <span className="truncate">{prod?.name ?? item.productId}</span>
                      <Badge variant="destructive">{item.quantityAvailable} left</Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ready for Dispatch ({readyOrders.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {readyOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground">No orders ready for dispatch.</p>
            ) : (
              <div className="space-y-2">
                {readyOrders.slice(0, 8).map((o) => (
                  <div key={o.id} className="flex items-center justify-between text-sm">
                    <div>
                      <span className="font-medium">#{o.id.slice(0, 8)}</span>
                      <span className="text-muted-foreground ml-2">{o.customerName}</span>
                    </div>
                    <StatusBadge status={o.status} />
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
