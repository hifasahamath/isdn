import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { useNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from "@/hooks/useSupabaseData";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, BellOff, CheckCheck, ShoppingBag, CreditCard, Truck, AlertTriangle, Info, Loader2 } from "lucide-react";
import type { NotificationType } from "@/types";

const typeIcons: Record<NotificationType, React.ElementType> = {
  order: ShoppingBag,
  payment: CreditCard,
  delivery: Truck,
  stock: AlertTriangle,
  system: Info,
};

const typeColors: Record<NotificationType, string> = {
  order: "bg-primary/10 text-primary",
  payment: "bg-primary/10 text-primary",
  delivery: "bg-primary/10 text-primary",
  stock: "bg-destructive/10 text-destructive",
  system: "bg-muted text-muted-foreground",
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const { data: notifications = [], isLoading } = useNotifications(user?.uid);
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  if (!user) return null;

  const unread = notifications.filter((n) => !n.isRead).length;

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
        title="Notifications"
        description={unread > 0 ? `${unread} unread notification(s)` : "You're all caught up!"}
      >
        {unread > 0 && (
          <Button variant="outline" size="sm" onClick={() => markAllRead.mutate(user.uid)}>
            <CheckCheck className="mr-2 h-4 w-4" /> Mark All Read
          </Button>
        )}
      </PageHeader>

      {notifications.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 gap-3">
            <BellOff className="h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground">No notifications yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => {
            const Icon = typeIcons[n.type] || Bell;
            return (
              <Card
                key={n.id}
                className={`cursor-pointer transition-shadow hover:shadow-md ${!n.isRead ? "border-primary/30 bg-primary/[0.02]" : ""}`}
                onClick={() => { if (!n.isRead) markRead.mutate(n.id); }}
              >
                <CardContent className="p-4">
                  <div className="flex gap-3">
                    <div className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${typeColors[n.type]}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className={`text-sm ${!n.isRead ? "font-semibold" : "font-medium"}`}>
                            {n.title}
                          </p>
                          <p className="text-sm text-muted-foreground mt-0.5">{n.message}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {!n.isRead && (
                            <div className="h-2 w-2 rounded-full bg-primary" />
                          )}
                          <span className="text-xs text-muted-foreground">{timeAgo(n.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
