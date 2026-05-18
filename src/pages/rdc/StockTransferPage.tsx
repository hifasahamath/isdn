import { useState, useMemo } from "react";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useProducts, useRdcs, useTransfersByRdc, useCreateTransfer, useUpdateTransferStatus } from "@/hooks/useSupabaseData";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Plus, ArrowLeftRight, Loader2 } from "lucide-react";

export default function StockTransferPage() {
  const { user } = useAuth();
  const rdcId = user?.assignedRdcId || "";
  const { data: rdcs = [] } = useRdcs();
  const rdc = rdcs.find((r) => r.id === rdcId);
  const { data: products = [] } = useProducts();
  const { data: transfers = [], isLoading } = useTransfersByRdc(rdcId);
  const createMutation = useCreateTransfer();
  const updateMutation = useUpdateTransferStatus();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [productId, setProductId] = useState("");
  const [toRdcId, setToRdcId] = useState("");
  const [quantity, setQuantity] = useState<number>(0);

  const sortedTransfers = useMemo(
    () => [...transfers].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [transfers]
  );

  const otherRdcs = useMemo(() => rdcs.filter((r) => r.id !== rdcId), [rdcs, rdcId]);
  const activeProducts = useMemo(() => products.filter((p) => p.isActive), [products]);

  const handleCreate = () => {
    if (!productId || !toRdcId || quantity <= 0) {
      toast({ title: "Validation error", description: "Fill all fields with valid data.", variant: "destructive" });
      return;
    }
    createMutation.mutate(
      {
        productId,
        fromRdcId: rdcId,
        toRdcId,
        quantity,
        status: "requested",
        requestedBy: user?.uid || "",
      },
      {
        onSuccess: () => {
          const prod = products.find((p) => p.id === productId);
          const dest = rdcs.find((r) => r.id === toRdcId);
          toast({ title: "Transfer requested", description: `${quantity}× ${prod?.name} → ${dest?.name}` });
          setDialogOpen(false);
          setProductId("");
          setToRdcId("");
          setQuantity(0);
        },
        onError: (err) => {
          toast({ title: "Transfer failed", description: String(err), variant: "destructive" });
        },
      }
    );
  };

  const handleApprove = (transferId: string) => {
    updateMutation.mutate(
      { transferId, status: "approved", approvedBy: user?.uid },
      { onSuccess: () => toast({ title: "Transfer approved" }) }
    );
  };

  const handleComplete = (transferId: string) => {
    updateMutation.mutate(
      { transferId, status: "completed" },
      { onSuccess: () => toast({ title: "Transfer completed" }) }
    );
  };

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
        title="Stock Transfers"
        description={`Inter-RDC transfers for ${rdc?.name ?? rdcId}.`}
      >
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Request Transfer
        </Button>
      </PageHeader>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedTransfers.map((t) => {
                const prod = products.find((p) => p.id === t.productId);
                const from = rdcs.find((r) => r.id === t.fromRdcId);
                const to = rdcs.find((r) => r.id === t.toRdcId);
                return (
                  <TableRow key={t.id}>
                    <TableCell className="text-sm font-medium">{prod?.name ?? t.productId}</TableCell>
                    <TableCell className="text-sm">{from?.name ?? t.fromRdcId}</TableCell>
                    <TableCell className="text-sm">{to?.name ?? t.toRdcId}</TableCell>
                    <TableCell className="text-right font-semibold">{t.quantity}</TableCell>
                    <TableCell><StatusBadge status={t.status} /></TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(t.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        {t.status === "requested" && (
                          <Button size="sm" variant="outline" onClick={() => handleApprove(t.id)}>
                            Approve
                          </Button>
                        )}
                        {(t.status === "approved" || t.status === "in_transit") && (
                          <Button size="sm" variant="outline" onClick={() => handleComplete(t.id)}>
                            Complete
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {sortedTransfers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No transfers found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Stock Transfer</DialogTitle>
            <DialogDescription>
              Transfer stock from {rdc?.name} to another RDC.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Product *</Label>
              <Select value={productId} onValueChange={setProductId}>
                <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                <SelectContent>
                  {activeProducts.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Destination RDC *</Label>
              <Select value={toRdcId} onValueChange={setToRdcId}>
                <SelectTrigger><SelectValue placeholder="Select destination" /></SelectTrigger>
                <SelectContent>
                  {otherRdcs.map((r) => (
                    <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Quantity *</Label>
              <Input
                type="number"
                min={1}
                value={quantity || ""}
                onChange={(e) => setQuantity(Number(e.target.value))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending}>
              <ArrowLeftRight className="mr-2 h-4 w-4" />
              {createMutation.isPending ? "Submitting…" : "Submit Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
