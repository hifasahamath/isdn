import { create } from "zustand";
import type { AppNotification, NotificationType } from "@/types";
import { NOTIFICATIONS } from "@/data/seedData";

interface NotificationStore {
  notifications: AppNotification[];
  addNotification: (n: AppNotification) => void;
  pushNotification: (userId: string, title: string, message: string, type: NotificationType) => void;
  markAsRead: (id: string) => void;
  markAllRead: (userId: string) => void;
  getForUser: (userId: string) => AppNotification[];
  unreadCountForUser: (userId: string) => number;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [...NOTIFICATIONS],

  addNotification: (n) =>
    set((s) => ({ notifications: [n, ...s.notifications] })),

  pushNotification: (userId, title, message, type) => {
    const n: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId,
      title,
      message,
      type,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ notifications: [n, ...s.notifications] }));
  },

  markAsRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    })),

  markAllRead: (userId) =>
    set((s) => ({
      notifications: s.notifications.map((n) =>
        n.userId === userId ? { ...n, isRead: true } : n
      ),
    })),

  getForUser: (userId) =>
    get().notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),

  unreadCountForUser: (userId) =>
    get().notifications.filter((n) => n.userId === userId && !n.isRead).length,
}));
