import { useState } from "react";
import { formatLKR } from "@/lib/utils";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { usePaymentStore } from "@/store/paymentStore";
import { useOrderStore } from "@/store/orderStore";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import type { PaymentStatus } from "@/types";

const STATUS_OPTIONS: PaymentStatus[] = ["unpaid", "pending", "paid", "failed", "refunded"];

export default function AdminPaymentsPage() {
  const { payments } = usePaymentStore();
  const { orders } = useOrderStore();
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = payments
    .filter((p) => statusFilter === "all" || p.paymentStatus === statusFilter)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const totalPaid = payments
    .filter((p) => p.paymentStatus === "paid")
    .reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description={`${payments.length} payment records · ${formatLKR(totalPaid)} collected.`}
      />

      <div className="flex gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48"><SelectValue placeholder="All Statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Payment ID</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Method</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Stripe Session</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => {
                const order = orders.find((o) => o.id === p.orderId);
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium text-sm">#{p.id}</TableCell>
                    <TableCell className="text-sm">#{p.orderId}</TableCell>
                    <TableCell className="text-sm">{order?.customerName ?? "—"}</TableCell>
                    <TableCell className="text-sm capitalize">{p.paymentMethod || "—"}</TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatLKR(p.amount)}
                    </TableCell>
                    <TableCell><StatusBadge status={p.paymentStatus} /></TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {p.paidAt
                        ? new Date(p.paidAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
                        : new Date(p.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })
                      }
                    </TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground max-w-[150px] truncate">
                      {p.stripeSessionId || "—"}
                    </TableCell>
                  </TableRow>
                );
              })}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No payments match this filter.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
