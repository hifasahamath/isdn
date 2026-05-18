import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, getRoleDashboardPath } from "@/context/AuthContext";
import { useGlobalRealtimeSync } from "@/hooks/useRealtimeSubscription";
import { useUnreadNotificationCount } from "@/hooks/useUnreadNotificationCount";
import { NavLink } from "@/components/NavLink";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard, Package, ShoppingCart, ClipboardList, Truck,
  BarChart3, Users, Tag, Warehouse, ArrowLeftRight, Bell, Settings,
  LogOut, MapPin, CreditCard, ShoppingBag, Box,
} from "lucide-react";
import type { UserRole } from "@/types";

interface NavItem {
  title: string;
  url: string;
  icon: React.ElementType;
}

const navByRole: Record<UserRole, { label: string; items: NavItem[] }[]> = {
  admin: [
    {
      label: "Overview",
      items: [
        { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
        { title: "Reports", url: "/admin/reports", icon: BarChart3 },
      ],
    },
    {
      label: "Catalog",
      items: [
        { title: "Products", url: "/admin/products", icon: Package },
        { title: "Categories", url: "/admin/categories", icon: Box },
        { title: "Promotions", url: "/admin/promotions", icon: Tag },
      ],
    },
    {
      label: "Operations",
      items: [
        { title: "Orders", url: "/admin/orders", icon: ClipboardList },
        { title: "Inventory", url: "/admin/inventory", icon: Warehouse },
        { title: "Deliveries", url: "/admin/deliveries", icon: Truck },
        { title: "Payments", url: "/admin/payments", icon: CreditCard },
      ],
    },
    {
      label: "Management",
      items: [
        { title: "Users", url: "/admin/users", icon: Users },
      ],
    },
  ],
  customer: [
    {
      label: "Shop",
      items: [
        { title: "Dashboard", url: "/customer", icon: LayoutDashboard },
        { title: "Catalog", url: "/customer/catalog", icon: ShoppingBag },
        { title: "Cart", url: "/customer/cart", icon: ShoppingCart },
      ],
    },
    {
      label: "Orders",
      items: [
        { title: "My Orders", url: "/customer/orders", icon: ClipboardList },
        { title: "Track Delivery", url: "/customer/tracking", icon: MapPin },
      ],
    },
    {
      label: "Account",
      items: [
        { title: "Notifications", url: "/customer/notifications", icon: Bell },
        { title: "Profile", url: "/customer/profile", icon: Settings },
      ],
    },
  ],
  rdc_staff: [
    {
      label: "Overview",
      items: [
        { title: "Dashboard", url: "/rdc", icon: LayoutDashboard },
      ],
    },
    {
      label: "Operations",
      items: [
        { title: "Inventory", url: "/rdc/inventory", icon: Warehouse },
        { title: "Orders", url: "/rdc/orders", icon: ClipboardList },
        { title: "Stock Adjust", url: "/rdc/stock-adjustment", icon: Box },
        { title: "Transfers", url: "/rdc/transfers", icon: ArrowLeftRight },
      ],
    },
  ],
  logistics: [
    {
      label: "Overview",
      items: [
        { title: "Dashboard", url: "/logistics", icon: LayoutDashboard },
      ],
    },
    {
      label: "Deliveries",
      items: [
        { title: "All Deliveries", url: "/logistics/deliveries", icon: Truck },
        { title: "Route Map", url: "/logistics/map", icon: MapPin },
      ],
    },
  ],
  driver: [
    {
      label: "Overview",
      items: [
        { title: "Dashboard", url: "/driver", icon: LayoutDashboard },
      ],
    },
    {
      label: "Deliveries",
      items: [
        { title: "My Deliveries", url: "/driver/deliveries", icon: Truck },
        { title: "Map", url: "/driver/map", icon: MapPin },
      ],
    },
  ],
};

function SidebarNav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";

  if (!user) return null;
  const groups = navByRole[user.role] || [];

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <div className="flex h-14 items-center gap-2 px-4 border-b border-sidebar-border">
        <img src="/logo.svg" alt="ISDN logo" className="h-6 w-6 object-contain" />
        {!collapsed && <span className="font-bold text-sm text-sidebar-foreground">ISDN</span>}
      </div>
      <SidebarContent>
        {groups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-sidebar-muted text-xs uppercase tracking-wider">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        end={item.url === getRoleDashboardPath(user.role)}
                        className="hover:bg-sidebar-accent"
                        activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                      >
                        <item.icon className="mr-2 h-4 w-4 shrink-0" />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <div className="mt-auto border-t border-sidebar-border p-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground transition-default"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Log out</span>}
        </button>
      </div>
    </Sidebar>
  );
}

function NotificationBell({ userId, role }: { userId: string; role: UserRole }) {
  const navigate = useNavigate();
  const { data: unread = 0 } = useUnreadNotificationCount(userId);

  const notifPath = role === "customer" ? "/customer/notifications" : "#";

  return (
    <button
      onClick={() => { if (notifPath !== "#") navigate(notifPath); }}
      className="relative p-1.5 rounded-md hover:bg-accent transition-default"
      aria-label={`Notifications${unread > 0 ? ` (${unread} unread)` : ""}`}
    >
      <Bell className="h-5 w-5 text-muted-foreground" />
      {unread > 0 && (
        <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center px-1">
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </button>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  // Global realtime sync — invalidates React Query caches on any DB change
  useGlobalRealtimeSync(user?.uid, user?.assignedRdcId ?? undefined);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <SidebarNav />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/95 backdrop-blur px-4">
            <SidebarTrigger />
            <div className="flex-1" />
            {user && (
              <div className="flex items-center gap-3">
                <NotificationBell userId={user.uid} role={user.role} />
                <span className="text-sm text-muted-foreground hidden sm:inline">
                  {user.fullName}
                </span>
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                  {user.fullName.split(" ").map((n) => n[0]).join("")}
                </div>
              </div>
            )}
          </header>
          <main className="flex-1 p-4 sm:p-6">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
