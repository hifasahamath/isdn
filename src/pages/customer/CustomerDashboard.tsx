import { useMemo } from "react";
import { PageHeader } from "@/components/PageHeader";
import { DashboardCard } from "@/components/DashboardCard";
import { useAuth } from "@/context/AuthContext";
import { useOrdersByCustomer, useDeliveries, useActivePromotions } from "@/hooks/useSupabaseData";
import { ShoppingBag, Clock, Truck, Tag } from "lucide-react";

export default function CustomerDashboard() {
  const { user } = useAuth();
  const { data: orders = [] } = useOrdersByCustomer(user?.uid);
  const { data: deliveries = [] } = useDeliveries();
  const { data: promotions = [] } = useActivePromotions();

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const pendingPayments = orders.filter((o) => o.paymentStatus === "unpaid" || o.paymentStatus === "pending").length;

    const myOrderIds = new Set(orders.map((o) => o.id));
    const inTransit = deliveries.filter(
      (d) => myOrderIds.has(d.orderId) && ["assigned", "out_for_delivery"].includes(d.deliveryStatus)
    ).length;

    const activePromos = promotions.length;

    const thisMonth = new Date();
    const monthStart = new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 1).toISOString();
    const ordersThisMonth = orders.filter((o) => o.createdAt >= monthStart).length;

    return { totalOrders, pendingPayments, inTransit, activePromos, ordersThisMonth };
  }, [orders, deliveries, promotions]);

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Welcome back! Here's your overview." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard
          title="Total Orders"
          value={String(stats.totalOrders)}
          icon={ShoppingBag}
          trend={{ value: stats.ordersThisMonth, label: "this month" }}
        />
        <DashboardCard title="Pending Payments" value={String(stats.pendingPayments)} icon={Clock} />
        <DashboardCard title="In Transit" value={String(stats.inTransit)} icon={Truck} />
        <DashboardCard title="Active Promos" value={String(stats.activePromos)} icon={Tag} />
      </div>
    </div>
  );
}
