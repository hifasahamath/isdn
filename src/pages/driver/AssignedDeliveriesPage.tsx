import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useDeliveriesByDriver, useRdcs } from "@/hooks/useSupabaseData";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Eye, Loader2 } from "lucide-react";
import type { DeliveryStatus } from "@/types";

const STATUS_OPTIONS: DeliveryStatus[] = ["pending", "assigned", "out_for_delivery", "delivered", "failed"];

export default function AssignedDeliveriesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: deliveries = [], isLoading } = useDeliveriesByDriver(user?.uid);
  const { data: rdcs = [] } = useRdcs();
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = useMemo(
    () => deliveries
      .filter((d) => statusFilter === "all" || d.deliveryStatus === statusFilter)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [deliveries, statusFilter]
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="My Deliveries" description="All deliveries assigned to you." />

      <div className="flex gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48"><SelectValue placeholder="All Statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s} value={s} className="capitalize">{s.replace(/_/g, " ")}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>RDC</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>ETA</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-medium text-sm">#{d.id.slice(0, 8)}</TableCell>
                  <TableCell className="text-sm">{d.orderId ? `#${d.orderId.slice(0, 8)}` : "—"}</TableCell>
                  <TableCell className="text-sm">{d.vehicleNumber}</TableCell>
                  <TableCell className="text-sm">{rdcs.find((r) => r.id === d.rdcId)?.name ?? d.rdcId}</TableCell>
                  <TableCell><StatusBadge status={d.deliveryStatus} /></TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {d.eta ? new Date(d.eta).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => navigate(`/driver/deliveries/${d.id}`)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No deliveries match this filter.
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
