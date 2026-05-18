import { create } from "zustand";
import type { User, UserRole } from "@/types";

const SEED_USERS: User[] = [
  {
    uid: "admin-001", fullName: "Alex Morgan", email: "admin@isdn.com",
    role: "admin", phone: "555-0100", isActive: true,
    createdAt: "2025-12-01T08:00:00Z", updatedAt: "2026-03-14T08:00:00Z",
  },
  {
    uid: "rdc-001", fullName: "Jordan Lee", email: "rdc-central@isdn.com",
    role: "rdc_staff", phone: "555-0200", assignedRdcId: "rdc-central",
    isActive: true, createdAt: "2025-12-05T08:00:00Z", updatedAt: "2026-03-14T08:00:00Z",
  },
  {
    uid: "rdc-002", fullName: "Taylor Kim", email: "rdc-north@isdn.com",
    role: "rdc_staff", phone: "555-0210", assignedRdcId: "rdc-north",
    isActive: true, createdAt: "2025-12-06T08:00:00Z", updatedAt: "2026-03-14T08:00:00Z",
  },
  {
    uid: "rdc-003", fullName: "Dana Patel", email: "rdc-south@isdn.com",
    role: "rdc_staff", phone: "555-0220", assignedRdcId: "rdc-south",
    isActive: true, createdAt: "2025-12-07T08:00:00Z", updatedAt: "2026-03-14T08:00:00Z",
  },
  {
    uid: "rdc-004", fullName: "Chris Nakamura", email: "rdc-east@isdn.com",
    role: "rdc_staff", phone: "555-0230", assignedRdcId: "rdc-east",
    isActive: true, createdAt: "2025-12-08T08:00:00Z", updatedAt: "2026-03-14T08:00:00Z",
  },
  {
    uid: "rdc-005", fullName: "Morgan Reyes", email: "rdc-west@isdn.com",
    role: "rdc_staff", phone: "555-0240", assignedRdcId: "rdc-west",
    isActive: true, createdAt: "2025-12-09T08:00:00Z", updatedAt: "2026-03-14T08:00:00Z",
  },
  {
    uid: "log-001", fullName: "Casey Rivera", email: "logistics@isdn.com",
    role: "logistics", phone: "555-0300", assignedRdcId: "rdc-central",
    isActive: true, createdAt: "2025-12-10T08:00:00Z", updatedAt: "2026-03-14T08:00:00Z",
  },
  {
    uid: "drv-001", fullName: "Marcus Bennett", email: "driver@isdn.com",
    role: "driver", phone: "555-0500", assignedRdcId: "rdc-central",
    isActive: true, createdAt: "2025-12-15T08:00:00Z", updatedAt: "2026-03-14T08:00:00Z",
  },
  {
    uid: "drv-002", fullName: "Lisa Chen", email: "driver2@isdn.com",
    role: "driver", phone: "555-0510", assignedRdcId: "rdc-north",
    isActive: true, createdAt: "2025-12-16T08:00:00Z", updatedAt: "2026-03-14T08:00:00Z",
  },
  {
    uid: "drv-003", fullName: "Sam Torres", email: "driver3@isdn.com",
    role: "driver", phone: "555-0520", assignedRdcId: "rdc-south",
    isActive: true, createdAt: "2025-12-17T08:00:00Z", updatedAt: "2026-03-14T08:00:00Z",
  },
  {
    uid: "cust-001", fullName: "Pat Williams", email: "customer@isdn.com",
    role: "customer", phone: "555-0400", retailerName: "Quick Mart",
    isActive: true, createdAt: "2026-01-05T08:00:00Z", updatedAt: "2026-03-14T08:00:00Z",
  },
  {
    uid: "cust-002", fullName: "Robin Clarke", email: "robin@quickmart.com",
    role: "customer", phone: "555-0410", retailerName: "Fresh & Easy",
    isActive: true, createdAt: "2026-01-20T08:00:00Z", updatedAt: "2026-03-14T08:00:00Z",
  },
  {
    uid: "cust-003", fullName: "Avery Santos", email: "avery@islandshop.com",
    role: "customer", phone: "555-0420", retailerName: "Island Shop",
    isActive: false, createdAt: "2026-02-10T08:00:00Z", updatedAt: "2026-03-01T08:00:00Z",
  },
];

interface UserStore {
  users: User[];
  getUserById: (uid: string) => User | undefined;
  getUsersByRole: (role: UserRole) => User[];
  toggleUserActive: (uid: string) => void;
  addUser: (user: User) => void;
  updateUser: (uid: string, data: Partial<User>) => void;
}

export const useUserStore = create<UserStore>((set, get) => ({
  users: [...SEED_USERS],

  getUserById: (uid) => get().users.find((u) => u.uid === uid),

  getUsersByRole: (role) => get().users.filter((u) => u.role === role),

  toggleUserActive: (uid) =>
    set((state) => ({
      users: state.users.map((u) =>
        u.uid === uid ? { ...u, isActive: !u.isActive, updatedAt: new Date().toISOString() } : u
      ),
    })),

  addUser: (user) =>
    set((state) => ({ users: [user, ...state.users] })),

  updateUser: (uid, data) =>
    set((state) => ({
      users: state.users.map((u) =>
        u.uid === uid ? { ...u, ...data, updatedAt: new Date().toISOString() } : u
      ),
    })),
}));
