import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Pencil, Save, X } from "lucide-react";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [retailerName, setRetailerName] = useState(user?.retailerName || "");

  const handleSave = () => {
    if (!user) return;
    if (!fullName.trim()) {
      toast({ title: "Name required", variant: "destructive" });
      return;
    }
    const patch = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      retailerName: retailerName.trim() || undefined,
    };
    updateProfile(patch);
    toast({ title: "Profile updated" });
    setEditing(false);
  };

  const handleCancel = () => {
    setFullName(user?.fullName || "");
    setPhone(user?.phone || "");
    setRetailerName(user?.retailerName || "");
    setEditing(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Profile & Settings" />
      <Card className="max-w-lg">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Personal Information</CardTitle>
          {!editing && (
            <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
              <Pencil className="mr-1 h-3.5 w-3.5" /> Edit
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {editing ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={user?.email || ""} disabled className="opacity-60" />
              </div>
              {user?.role === "customer" && (
                <div className="space-y-2">
                  <Label htmlFor="retailerName">Business Name</Label>
                  <Input id="retailerName" value={retailerName} onChange={(e) => setRetailerName(e.target.value)} />
                </div>
              )}
              <div className="space-y-2">
                <Label>Role</Label>
                <Input value={user?.role || ""} disabled className="opacity-60 capitalize" />
              </div>
              <div className="flex gap-2 pt-2">
                <Button onClick={handleSave}><Save className="mr-1 h-3.5 w-3.5" /> Save</Button>
                <Button variant="outline" onClick={handleCancel}><X className="mr-1 h-3.5 w-3.5" /> Cancel</Button>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div><span className="text-sm text-muted-foreground">Name</span><p className="font-medium">{user?.fullName}</p></div>
              <div><span className="text-sm text-muted-foreground">Email</span><p className="font-medium">{user?.email}</p></div>
              <div><span className="text-sm text-muted-foreground">Phone</span><p className="font-medium">{user?.phone || "—"}</p></div>
              <div><span className="text-sm text-muted-foreground">Role</span><p className="font-medium capitalize">{user?.role}</p></div>
              {user?.retailerName && <div><span className="text-sm text-muted-foreground">Business</span><p className="font-medium">{user.retailerName}</p></div>}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
