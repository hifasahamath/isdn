import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useOrdersByCustomer, useRdcs } from "@/hooks/useSupabaseData";
import { formatLKR } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShoppingBag, ChevronRight, Loader2 } from "lucide-react";

export default function OrderHistoryPage() {
  const { user } = useAuth();
  const { data: orders = [], isLoading } = useOrdersByCustomer(user?.uid);
  const { data: rdcs = [] } = useRdcs();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Order History"
        description="View all your past and current orders."
      />

      {orders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
            <ShoppingBag className="h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground">You haven't placed any orders yet.</p>
            <Button variant="outline" onClick={() => navigate("/customer/catalog")}>
              Browse Catalog
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const rdc = rdcs.find((r) => r.id === order.rdcId);
            return (
              <Card
                key={order.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => navigate(`/customer/orders/${order.id}`)}
              >
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm">#{order.id.slice(0, 8)}</span>
                        <StatusBadge status={order.status} />
                        <StatusBadge status={order.paymentStatus} label={`Pay: ${order.paymentStatus}`} />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {rdc?.name} · {new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-semibold">{formatLKR(order.total)}</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
