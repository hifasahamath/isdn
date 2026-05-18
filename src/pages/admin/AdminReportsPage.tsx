import { useState, useMemo } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useOrders, useAllOrderItems, usePayments, useDeliveries, useInventory, useProducts, useCategories, useRdcs } from "@/hooks/useSupabaseData";
import { formatLKR } from "@/lib/utils";
import { DollarSign, ShoppingCart, Truck, AlertTriangle, TrendingUp, Loader2 } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from "recharts";

const CHART_COLORS = [
  "hsl(217, 71%, 45%)",
  "hsl(142, 71%, 45%)",
  "hsl(38, 92%, 50%)",
  "hsl(0, 84%, 60%)",
  "hsl(262, 52%, 47%)",
  "hsl(190, 90%, 40%)",
];

export default function AdminReportsPage() {
  const { data: orders = [], isLoading: lo } = useOrders();
  const { data: orderItems = [], isLoading: loi } = useAllOrderItems();
  const { data: payments = [], isLoading: lpa } = usePayments();
  const { data: deliveries = [], isLoading: ld } = useDeliveries();
  const { data: inventory = [], isLoading: li } = useInventory();
  const { data: products = [] } = useProducts();
  const { data: categories = [] } = useCategories();
  const { data: rdcs = [] } = useRdcs();
  const [rdcFilter, setRdcFilter] = useState("all");

  const loading = lo || loi || lpa || ld || li;

  // ── KPI calculations ──
  const totalRevenue = payments.filter((p) => p.paymentStatus === "paid").reduce((s, p) => s + p.amount, 0);
  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const activeDeliveries = deliveries.filter((d) => ["assigned", "out_for_delivery"].includes(d.deliveryStatus)).length;
  const filteredInventory = rdcFilter === "all" ? inventory : inventory.filter((i) => i.rdcId === rdcFilter);
  const lowStockCount = filteredInventory.filter((i) => i.quantityAvailable <= i.reorderLevel).length;

  // ── Orders by Status (Bar) ──
  const ordersByStatus = useMemo(() => [
    { name: "Pending", value: orders.filter((o) => o.status === "pending").length },
    { name: "Confirmed", value: orders.filter((o) => o.status === "confirmed").length },
    { name: "Processing", value: orders.filter((o) => o.status === "processing").length },
    { name: "Ready", value: orders.filter((o) => o.status === "ready_for_delivery").length },
    { name: "Out", value: orders.filter((o) => o.status === "out_for_delivery").length },
    { name: "Delivered", value: orders.filter((o) => o.status === "delivered").length },
    { name: "Cancelled", value: orders.filter((o) => o.status === "cancelled").length },
  ], [orders]);

  // ── Deliveries by Status (Pie) ──
  const deliveriesByStatus = useMemo(() => [
    { name: "Pending", value: deliveries.filter((d) => d.deliveryStatus === "pending").length },
    { name: "Assigned", value: deliveries.filter((d) => d.deliveryStatus === "assigned").length },
    { name: "Out for Delivery", value: deliveries.filter((d) => d.deliveryStatus === "out_for_delivery").length },
    { name: "Delivered", value: deliveries.filter((d) => d.deliveryStatus === "delivered").length },
    { name: "Failed", value: deliveries.filter((d) => d.deliveryStatus === "failed").length },
  ].filter((d) => d.value > 0), [deliveries]);

  // ── Sales by Category (Pie) ──
  const salesByCategory = useMemo(() => categories.map((cat) => {
    const catProducts = products.filter((p) => p.categoryId === cat.id).map((p) => p.id);
    const total = orderItems
      .filter((oi) => catProducts.includes(oi.productId))
      .reduce((s, oi) => s + oi.lineTotal, 0);
    return { name: cat.name, value: Number(total.toFixed(2)) };
  }).filter((c) => c.value > 0), [categories, products, orderItems]);

  // ── Top Selling Products ──
  const topProducts = useMemo(() => {
    const map: Record<string, { name: string; qty: number; revenue: number }> = {};
    for (const oi of orderItems) {
      if (!map[oi.productId]) {
        map[oi.productId] = { name: oi.productName, qty: 0, revenue: 0 };
      }
      map[oi.productId].qty += oi.quantity;
      map[oi.productId].revenue += oi.lineTotal;
    }
    return Object.values(map).sort((a, b) => b.revenue - a.revenue).slice(0, 8);
  }, [orderItems]);

  // ── Inventory by RDC (Bar) ──
  const inventoryByRdc = useMemo(() => rdcs.map((rdc) => {
    const rdcInv = inventory.filter((i) => i.rdcId === rdc.id);
    const totalStock = rdcInv.reduce((s, i) => s + i.quantityAvailable, 0);
    const lowStock = rdcInv.filter((i) => i.quantityAvailable <= i.reorderLevel).length;
    return { name: rdc.name.replace(" RDC", "").replace(" (HQ)", ""), totalStock, lowStock };
  }), [rdcs, inventory]);

  // ── Sales Trend (daily for past 7 days based on real orders) ──
  const salesTrend = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date();
      day.setDate(day.getDate() - (6 - i));
      const dateStr = day.toISOString().slice(0, 10);
      const label = day.toLocaleDateString("en", { weekday: "short" });
      const dayOrders = orders.filter((o) => o.createdAt.slice(0, 10) === dateStr);
      const revenue = dayOrders.filter((o) => o.paymentStatus === "paid").reduce((s, o) => s + o.total, 0);
      return { name: label, revenue: Number(revenue.toFixed(2)), orders: dayOrders.length };
    });
  }, [orders]);

  // ── Payment breakdown ──
  const paymentBreakdown = useMemo(() => [
    { name: "Paid", value: payments.filter((p) => p.paymentStatus === "paid").length },
    { name: "Pending", value: payments.filter((p) => p.paymentStatus === "pending").length },
    { name: "Unpaid", value: payments.filter((p) => p.paymentStatus === "unpaid").length },
    { name: "Failed", value: payments.filter((p) => p.paymentStatus === "failed").length },
  ].filter((p) => p.value > 0), [payments]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader title="Reports & Analytics" description="Island-wide performance metrics and insights." />
        <Select value={rdcFilter} onValueChange={setRdcFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by RDC" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All RDCs</SelectItem>
            {rdcs.map((r) => (
              <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard title="Total Revenue" value={formatLKR(totalRevenue)} icon={DollarSign} />
        <KpiCard title="Total Orders" value={String(totalOrders)} icon={ShoppingCart} />
        <KpiCard title="Pending Orders" value={String(pendingOrders)} icon={TrendingUp} />
        <KpiCard title="Active Deliveries" value={String(activeDeliveries)} icon={Truck} />
        <KpiCard title="Low Stock Items" value={String(lowStockCount)} icon={AlertTriangle} accent />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="sales" className="space-y-4">
        <TabsList>
          <TabsTrigger value="sales">Sales</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="deliveries">Deliveries</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
        </TabsList>

        {/* Sales Tab */}
        <TabsContent value="sales" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="Revenue Trend (7 Days)" description="Daily revenue and order count">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={salesTrend}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" className="text-xs fill-muted-foreground" />
                  <YAxis yAxisId="left" className="text-xs fill-muted-foreground" />
                  <YAxis yAxisId="right" orientation="right" className="text-xs fill-muted-foreground" />
                  <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="revenue" stroke={CHART_COLORS[0]} strokeWidth={2} name="Revenue (Rs)" />
                  <Line yAxisId="right" type="monotone" dataKey="orders" stroke={CHART_COLORS[1]} strokeWidth={2} name="Orders" />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Sales by Category" description="Revenue breakdown by product category">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={salesByCategory} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value" label={({ name, value }) => `${name}: Rs ${value}`}>
                    {salesByCategory.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <ChartCard title="Top Selling Products" description="By revenue">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topProducts} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis type="number" className="text-xs fill-muted-foreground" />
                <YAxis type="category" dataKey="name" width={160} className="text-xs fill-muted-foreground" />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                <Bar dataKey="revenue" fill={CHART_COLORS[0]} radius={[0, 4, 4, 0]} name="Revenue ($)" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </TabsContent>

        {/* Orders Tab */}
        <TabsContent value="orders" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="Orders by Status" description="Current distribution">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={ordersByStatus}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" className="text-xs fill-muted-foreground" />
                  <YAxis className="text-xs fill-muted-foreground" />
                  <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                  <Bar dataKey="value" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} name="Orders" />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Payment Status" description="All payment records">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={paymentBreakdown} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {paymentBreakdown.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </TabsContent>

        {/* Deliveries Tab */}
        <TabsContent value="deliveries" className="space-y-4">
          <ChartCard title="Deliveries by Status" description="All delivery records">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={deliveriesByStatus} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {deliveriesByStatus.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </TabsContent>

        {/* Inventory Tab */}
        <TabsContent value="inventory" className="space-y-4">
          <ChartCard title="Stock Levels by RDC" description="Total units and low-stock item count">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={inventoryByRdc}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="name" className="text-xs fill-muted-foreground" />
                <YAxis className="text-xs fill-muted-foreground" />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                <Legend />
                <Bar dataKey="totalStock" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} name="Total Stock" />
                <Bar dataKey="lowStock" fill={CHART_COLORS[3]} radius={[4, 4, 0, 0]} name="Low Stock Items" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ── Sub-components ──

function KpiCard({ title, value, icon: Icon, accent }: { title: string; value: string; icon: React.ElementType; accent?: boolean }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${accent ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function ChartCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
