import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { PublicLayout } from "@/layouts/PublicLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";

export default function RegisterPage() {
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", retailerName: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form.email, form.password, {
        fullName: form.fullName,
        phone: form.phone,
        retailerName: form.retailerName,
      });
      toast({ title: "Account created!", description: "Please check your email to confirm your account." });
      navigate("/login");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Registration failed";
      toast({ title: "Registration failed", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <PublicLayout>
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Create Account</CardTitle>
          <CardDescription>Register as a retailer on ISDN</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Full Name</Label><Input value={form.fullName} onChange={update("fullName")} required /></div>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={update("email")} required /></div>
            <div className="space-y-2"><Label>Phone</Label><Input value={form.phone} onChange={update("phone")} /></div>
            <div className="space-y-2"><Label>Business Name</Label><Input value={form.retailerName} onChange={update("retailerName")} /></div>
            <div className="space-y-2"><Label>Password</Label><Input type="password" value={form.password} onChange={update("password")} required minLength={6} /></div>
          </CardContent>
          <CardFooter className="flex-col gap-3">
            <Button type="submit" className="w-full" disabled={loading}>{loading ? "Creating…" : "Create Account"}</Button>
            <Link to="/login" className="text-sm text-primary hover:underline">Already have an account?</Link>
          </CardFooter>
        </form>
      </Card>
    </PublicLayout>
  );
}
