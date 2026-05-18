import { useState, useMemo } from "react";
import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { useInventoryByRdc, useProducts, useTransactionsByRdc, useAdjustInventory, useRdcs } from "@/hooks/useSupabaseData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Plus, ArrowUp, ArrowDown, Loader2 } from "lucide-react";

export default function StockAdjustmentPage() {
  const { user } = useAuth();
  const rdcId = user?.assignedRdcId || "";
  const { data: rdcs = [] } = useRdcs();
  const rdc = rdcs.find((r) => r.id === rdcId);
  const { data: inventory = [] } = useInventoryByRdc(rdcId);
  const { data: products = [] } = useProducts();
  const { data: transactions = [], isLoading } = useTransactionsByRdc(rdcId);
  const adjustMutation = useAdjustInventory();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState<number>(0);
  const [note, setNote] = useState("");

  const recentTransactions = useMemo(
    () => transactions.slice(0, 50),
    [transactions]
  );

  const activeProducts = useMemo(
    () => products.filter((p) => p.isActive),
    [products]
  );

  const handleSubmit = () => {
    if (!productId || quantity === 0) {
      toast({ title: "Invalid input", description: "Select a product and enter a non-zero quantity.", variant: "destructive" });
      return;
    }
    adjustMutation.mutate(
      {
        productId,
        rdcId,
        quantity,
        note: note || "Manual adjustment",
        createdBy: user?.uid || "",
      },
      {
        onSuccess: () => {
          const prod = products.find((p) => p.id === productId);
          toast({
            title: "Stock adjusted",
            description: `${prod?.name}: ${quantity > 0 ? "+" : ""}${quantity} units.`,
          });
          setDialogOpen(false);
          setProductId("");
          setQuantity(0);
          setNote("");
        },
        onError: (err) => {
          toast({ title: "Adjustment failed", description: String(err), variant: "destructive" });
        },
      }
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
        title="Stock Adjustment"
        description={`Manual stock corrections for ${rdc?.name ?? rdcId}.`}
      >
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> New Adjustment
        </Button>
      </PageHeader>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead>Note</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentTransactions.map((txn) => {
                const prod = products.find((p) => p.id === txn.productId);
                const isPositive = txn.quantity > 0 || txn.type === "stock_in" || txn.type === "transfer_in";
                return (
                  <TableRow key={txn.id}>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(txn.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                    </TableCell>
                    <TableCell className="text-sm font-medium">{prod?.name ?? txn.productId}</TableCell>
                    <TableCell>
                      <span className="text-xs capitalize px-2 py-0.5 rounded bg-secondary text-secondary-foreground">
                        {txn.type.replace(/_/g, " ")}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={`flex items-center justify-end gap-1 font-semibold ${isPositive ? "text-primary" : "text-destructive"}`}>
                        {isPositive ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                        {Math.abs(txn.quantity)}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{txn.note}</TableCell>
                  </TableRow>
                );
              })}
              {recentTransactions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No transactions recorded yet.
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
            <DialogTitle>New Stock Adjustment</DialogTitle>
            <DialogDescription>
              Enter a positive number to add stock, negative to subtract.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Product *</Label>
              <Select value={productId} onValueChange={setProductId}>
                <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                <SelectContent>
                  {activeProducts.map((p) => {
                    const inv = inventory.find((i) => i.productId === p.id);
                    return (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} (current: {inv?.quantityAvailable ?? 0})
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Quantity Change *</Label>
              <Input
                type="number"
                value={quantity || ""}
                onChange={(e) => setQuantity(Number(e.target.value))}
                placeholder="e.g. 10 or -5"
              />
            </div>
            <div className="space-y-2">
              <Label>Reason / Note</Label>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Describe the reason for this adjustment"
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={adjustMutation.isPending}>
              {adjustMutation.isPending ? "Saving…" : "Submit Adjustment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
