import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { useDeliveryById } from "@/hooks/useSupabaseData";
import { updateDeliveryStatus } from "@/services/deliveryService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Truck, CheckCircle, XCircle, Play, Loader2 } from "lucide-react";
import type { DeliveryStatus } from "@/types";

const NEXT_STATUSES: Record<DeliveryStatus, { status: DeliveryStatus; label: string; icon: React.ElementType; variant: "default" | "destructive" | "outline" }[]> = {
  pending: [{ status: "assigned", label: "Accept Assignment", icon: Play, variant: "default" }],
  assigned: [{ status: "out_for_delivery", label: "Start Delivery", icon: Truck, variant: "default" }],
  out_for_delivery: [
    { status: "delivered", label: "Mark Delivered", icon: CheckCircle, variant: "default" },
    { status: "failed", label: "Mark Failed", icon: XCircle, variant: "destructive" },
  ],
  delivered: [],
  failed: [{ status: "out_for_delivery", label: "Retry Delivery", icon: Truck, variant: "default" }],
};

export default function UpdateStatusPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: delivery, isLoading } = useDeliveryById(id);
  const [notes, setNotes] = useState("");
  const [updating, setUpdating] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!delivery) {
    return (
      <div className="space-y-6">
        <PageHeader title="Delivery Not Found" description="This delivery does not exist." />
        <Button variant="outline" onClick={() => navigate("/driver/deliveries")}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
      </div>
    );
  }

  const nextActions = NEXT_STATUSES[delivery.deliveryStatus] || [];

  const handleUpdate = async (newStatus: DeliveryStatus) => {
    setUpdating(true);
    try {
      await updateDeliveryStatus(delivery.id, newStatus, notes || undefined);
      queryClient.invalidateQueries({ queryKey: ["deliveries"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast({
        title: "Status updated",
        description: `Delivery → ${newStatus.replace(/_/g, " ")}`,
      });
      navigate(`/driver/deliveries/${delivery.id}`);
    } catch (err: any) {
      toast({ title: "Update failed", description: err.message, variant: "destructive" });
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(`/driver/deliveries/${delivery.id}`)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <PageHeader title={`Update Delivery #${delivery.id.slice(0, 8)}`} description="Change the delivery status." />
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Current Status</CardTitle></CardHeader>
        <CardContent>
          <StatusBadge status={delivery.deliveryStatus} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Notes (optional)</CardTitle></CardHeader>
        <CardContent>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add any delivery notes..."
            rows={3}
          />
        </CardContent>
      </Card>

      {nextActions.length > 0 ? (
        <div className="flex flex-wrap gap-3">
          {nextActions.map((action) => (
            <Button
              key={action.status}
              variant={action.variant}
              size="lg"
              className="flex-1 min-w-[180px]"
              onClick={() => handleUpdate(action.status)}
              disabled={updating}
            >
              {updating ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <action.icon className="mr-2 h-5 w-5" />}
              {action.label}
            </Button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-4">
          This delivery is in its final state. No further updates available.
        </p>
      )}
    </div>
  );
}
