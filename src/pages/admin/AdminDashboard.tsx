import { useMemo } from "react";
import { PageHeader } from "@/components/PageHeader";
import { DashboardCard } from "@/components/DashboardCard";
import { useOrders, useDeliveries, useInventory, useProducts } from "@/hooks/useSupabaseData";
import { formatLKR } from "@/lib/utils";
import { DollarSign, ShoppingCart, Truck, AlertTriangle, Package, BarChart3, Loader2 } from "lucide-react";

export default function AdminDashboard() {
  const { data: orders = [], isLoading: lo } = useOrders();
  const { data: deliveries = [], isLoading: ld } = useDeliveries();
  const { data: inventory = [], isLoading: li } = useInventory();
  const { data: products = [], isLoading: lp } = useProducts();

  const loading = lo || ld || li || lp;

  const stats = useMemo(() => {
    const totalSales = orders
      .filter((o) => o.paymentStatus === "paid")
      .reduce((sum, o) => sum + o.total, 0);

    const totalOrders = orders.length;

    const activeDeliveries = deliveries.filter(
      (d) => ["assigned", "out_for_delivery"].includes(d.deliveryStatus)
    ).length;

    const lowStockItems = inventory.filter(
      (i) => i.quantityAvailable <= i.reorderLevel
    ).length;

    const activeProducts = products.filter((p) => p.isActive).length;

    const aboveReorder = inventory.filter((i) => i.quantityAvailable > i.reorderLevel).length;
    const utilization = inventory.length > 0 ? Math.round((aboveReorder / inventory.length) * 100) : 0;

    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
    const ordersThisMonth = orders.filter((o) => o.createdAt >= thisMonthStart).length;
    const ordersLastMonth = orders.filter((o) => o.createdAt >= lastMonthStart && o.createdAt < thisMonthStart).length;
    const orderTrend = ordersLastMonth > 0
      ? Math.round(((ordersThisMonth - ordersLastMonth) / ordersLastMonth) * 100)
      : ordersThisMonth > 0 ? 100 : 0;

    return { totalSales, totalOrders, activeDeliveries, lowStockItems, activeProducts, utilization, orderTrend };
  }, [orders, deliveries, inventory, products]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Admin Dashboard" description="Head Office — island-wide overview." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardCard
          title="Total Sales"
          value={formatLKR(stats.totalSales)}
          icon={DollarSign}
        />
        <DashboardCard
          title="Total Orders"
          value={String(stats.totalOrders)}
          icon={ShoppingCart}
          trend={{ value: stats.orderTrend, label: "vs last month" }}
        />
        <DashboardCard title="Active Deliveries" value={String(stats.activeDeliveries)} icon={Truck} />
        <DashboardCard title="Low Stock Items" value={String(stats.lowStockItems)} icon={AlertTriangle} />
        <DashboardCard title="Products" value={String(stats.activeProducts)} icon={Package} />
        <DashboardCard
          title="RDC Utilization"
          value={`${stats.utilization}%`}
          icon={BarChart3}
        />
      </div>
    </div>
  );
}
