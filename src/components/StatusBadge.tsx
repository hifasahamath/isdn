import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { OrderStatus, PaymentStatus, DeliveryStatus, StockTransferStatus } from "@/types";

type StatusType = OrderStatus | PaymentStatus | DeliveryStatus | StockTransferStatus;

const statusConfig: Record<string, { label: string; className: string }> = {
  // Order
  pending: { label: "Pending", className: "bg-warning/15 text-warning border-warning/30" },
  confirmed: { label: "Confirmed", className: "bg-primary/15 text-primary border-primary/30" },
  processing: { label: "Processing", className: "bg-primary/15 text-primary border-primary/30" },
  ready_for_delivery: { label: "Ready", className: "bg-success/15 text-success border-success/30" },
  out_for_delivery: { label: "Out for Delivery", className: "bg-primary/15 text-primary border-primary/30" },
  delivered: { label: "Delivered", className: "bg-success/15 text-success border-success/30" },
  cancelled: { label: "Cancelled", className: "bg-destructive/15 text-destructive border-destructive/30" },
  // Payment
  unpaid: { label: "Unpaid", className: "bg-muted text-muted-foreground border-border" },
  paid: { label: "Paid", className: "bg-success/15 text-success border-success/30" },
  failed: { label: "Failed", className: "bg-destructive/15 text-destructive border-destructive/30" },
  refunded: { label: "Refunded", className: "bg-warning/15 text-warning border-warning/30" },
  // Delivery
  assigned: { label: "Assigned", className: "bg-primary/15 text-primary border-primary/30" },
  // Stock Transfer
  requested: { label: "Requested", className: "bg-warning/15 text-warning border-warning/30" },
  approved: { label: "Approved", className: "bg-primary/15 text-primary border-primary/30" },
  in_transit: { label: "In Transit", className: "bg-primary/15 text-primary border-primary/30" },
  completed: { label: "Completed", className: "bg-success/15 text-success border-success/30" },
  rejected: { label: "Rejected", className: "bg-destructive/15 text-destructive border-destructive/30" },
};

export interface StatusBadgeProps {
  status: StatusType;
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const config = statusConfig[status] || { label: status, className: "" };
  return (
    <Badge variant="outline" className={cn("font-medium capitalize", config.className, className)}>
      {label ?? config.label}
    </Badge>
  );
}
