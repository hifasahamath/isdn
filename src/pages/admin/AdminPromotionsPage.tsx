import { useState } from "react";
import { formatLKR } from "@/lib/utils";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { PRODUCTS } from "@/data/seedData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Tag } from "lucide-react";
import type { Promotion, DiscountType } from "@/types";
import { PROMOTIONS as SEED_PROMOS } from "@/data/seedData";

const emptyPromo: Omit<Promotion, "id"> = {
  title: "",
  description: "",
  productIds: [],
  discountType: "percentage",
  discountValue: 0,
  startsAt: "",
  endsAt: "",
  isActive: true,
};

export default function AdminPromotionsPage() {
  const { toast } = useToast();
  const [promotions, setPromotions] = useState<Promotion[]>([...SEED_PROMOS]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Promotion | null>(null);
  const [form, setForm] = useState<Omit<Promotion, "id">>(emptyPromo);
  const [deleteTarget, setDeleteTarget] = useState<Promotion | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyPromo });
    setDialogOpen(true);
  };

  const openEdit = (p: Promotion) => {
    setEditing(p);
    setForm({
      title: p.title,
      description: p.description,
      productIds: [...p.productIds],
      discountType: p.discountType,
      discountValue: p.discountValue,
      startsAt: p.startsAt.slice(0, 16),
      endsAt: p.endsAt.slice(0, 16),
      isActive: p.isActive,
    });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.title.trim() || !form.startsAt || !form.endsAt || form.discountValue <= 0) {
      toast({ title: "Validation error", description: "Fill all required fields.", variant: "destructive" });
      return;
    }

    if (editing) {
      setPromotions((prev) =>
        prev.map((p) => (p.id === editing.id ? { ...p, ...form } : p))
      );
      toast({ title: "Updated", description: `"${form.title}" has been updated.` });
    } else {
      const newPromo: Promotion = { id: `promo-${Date.now()}`, ...form };
      setPromotions((prev) => [...prev, newPromo]);
      toast({ title: "Created", description: `"${form.title}" has been created.` });
    }
    setDialogOpen(false);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setPromotions((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    toast({ title: "Deleted", description: `"${deleteTarget.title}" has been deleted.` });
    setDeleteTarget(null);
  };

  const toggleProduct = (productId: string) => {
    setForm((prev) => ({
      ...prev,
      productIds: prev.productIds.includes(productId)
        ? prev.productIds.filter((id) => id !== productId)
        : [...prev.productIds, productId],
    }));
  };

  const isPromoActive = (p: Promotion) => {
    const now = new Date();
    return p.isActive && new Date(p.startsAt) <= now && new Date(p.endsAt) >= now;
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Promotions" description="Manage discounts and promotional campaigns.">
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" /> New Promotion
        </Button>
      </PageHeader>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Period</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {promotions.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Tag className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{p.title}</p>
                        <p className="text-xs text-muted-foreground">{p.description}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {p.discountType === "percentage" ? `${p.discountValue}%` : formatLKR(p.discountValue)}
                  </TableCell>
                  <TableCell>{p.productIds.length} product(s)</TableCell>
                  <TableCell className="text-sm">
                    <div>{new Date(p.startsAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</div>
                    <div className="text-muted-foreground">
                      to {new Date(p.endsAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                    </div>
                  </TableCell>
                  <TableCell>
                    {isPromoActive(p) ? (
                      <StatusBadge status="delivered" label="Active" />
                    ) : p.isActive ? (
                      <StatusBadge status="pending" label="Scheduled" />
                    ) : (
                      <StatusBadge status="cancelled" label="Inactive" />
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(p)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(p)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {promotions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No promotions yet. Create one to get started.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Promotion" : "New Promotion"}</DialogTitle>
            <DialogDescription>
              {editing ? "Update the promotion details below." : "Fill in the details for the new promotion."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Discount Type</Label>
                <Select value={form.discountType} onValueChange={(v) => setForm({ ...form, discountType: v as DiscountType })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                    <SelectItem value="fixed">Fixed Amount ($)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Value *</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.discountValue || ""}
                  onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start *</Label>
                <Input type="datetime-local" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>End *</Label>
                <Input type="datetime-local" value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Apply to Products</Label>
              <div className="border rounded-md p-3 max-h-40 overflow-y-auto space-y-2">
                {PRODUCTS.filter((p) => p.isActive).map((product) => (
                  <label key={product.id} className="flex items-center gap-2 text-sm cursor-pointer">
                    <Checkbox
                      checked={form.productIds.includes(product.id)}
                      onCheckedChange={() => toggleProduct(product.id)}
                    />
                    {product.name}
                  </label>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">{form.productIds.length} selected</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? "Save Changes" : "Create Promotion"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Promotion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deleteTarget?.title}"? This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
