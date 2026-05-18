import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ShoppingCart, BarChart3, Truck, CreditCard, ArrowRight } from "lucide-react";

const features = [
  { icon: ShoppingCart, title: "Order Management", desc: "Centralized ordering for 5,000+ retailers across the island." },
  { icon: BarChart3, title: "Real-Time Inventory", desc: "Live stock levels synced across all 5 Regional Distribution Centres." },
  { icon: Truck, title: "Delivery Tracking", desc: "End-to-end delivery visibility with live status updates." },
  { icon: CreditCard, title: "Digital Payments", desc: "Secure online payments with automated invoice generation." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between">
          <span className="text-xl font-bold text-primary">ISDN</span>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild><Link to="/login">Log in</Link></Button>
            <Button asChild><Link to="/register">Get Started</Link></Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container py-20 text-center">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight max-w-3xl mx-auto">
          Island-Wide Sales Distribution,{" "}
          <span className="text-primary">Simplified</span>
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          IslandLink connects retailers, warehouses, and logistics teams on a single platform, replacing spreadsheets with real-time operations.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Button size="lg" asChild>
            <Link to="/register">Create Account <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/login">Sign In</Link>
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="container pb-20">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <Card key={f.title} className="transition-default hover:shadow-md">
              <CardContent className="p-6 space-y-3">
                <div className="rounded-lg bg-primary/10 p-3 w-fit">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} IslandLink Sales Distribution Network.
        </div>
      </footer>
    </div>
  );
}
