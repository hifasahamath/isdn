import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import type { User, UserRole } from "@/types";
import { supabase } from "@/lib/supabase";
import { getProfile, getUserRole } from "@/services/authService";
import type { Session } from "@supabase/supabase-js";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, data: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function buildUserFromSession(session: Session): Promise<User | null> {
  const userId = session.user.id;
  const [profile, role] = await Promise.all([
    getProfile(userId),
    getUserRole(userId),
  ]);

  if (!profile) return null;

  return {
    uid: profile.id,
    fullName: profile.full_name,
    email: profile.email,
    role: role ?? "customer",
    phone: profile.phone || undefined,
    retailerName: profile.retailer_name || undefined,
    assignedRdcId: profile.assigned_rdc_id || undefined,
    isActive: profile.is_active,
    createdAt: profile.created_at,
    updatedAt: profile.updated_at,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  // Fetch profile+role from a session, outside of onAuthStateChange
  const resolveUser = useCallback(async (session: Session | null) => {
    if (!session) {
      if (mountedRef.current) {
        setUser(null);
        setLoading(false);
      }
      return;
    }
    try {
      const appUser = await buildUserFromSession(session);
      if (mountedRef.current) {
        setUser(appUser);
      }
    } catch (err) {
      console.error("Error resolving user:", err);
      if (mountedRef.current) {
        setUser(null);
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    // 1. Restore existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      resolveUser(session);
    });

    // 2. Listen for auth changes — NO async work here to avoid deadlocks
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        // Defer DB calls out of this callback to avoid Supabase client deadlock
        if (_event === "SIGNED_OUT") {
          setUser(null);
          setLoading(false);
        } else if (_event === "SIGNED_IN" || _event === "TOKEN_REFRESHED") {
          // Use setTimeout to break out of the callback before making DB calls
          setTimeout(() => resolveUser(session), 0);
        }
      }
    );

    return () => {
      mountedRef.current = false;
      subscription.unsubscribe();
    };
  }, [resolveUser]);

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    // onAuthStateChange will fire SIGNED_IN and resolveUser will handle the rest
  };

  const register = async (email: string, password: string, data: Partial<User>) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: data.fullName || "New User",
          phone: data.phone,
          retailer_name: data.retailerName,
        },
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) throw error;
    // onAuthStateChange handles session
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  };

  const updateProfileFn = (data: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...data, updatedAt: new Date().toISOString() };
    setUser(updated);
    const updates: Record<string, unknown> = {};
    if (data.fullName) updates.full_name = data.fullName;
    if (data.phone !== undefined) updates.phone = data.phone;
    if (data.retailerName !== undefined) updates.retailer_name = data.retailerName;
    if (Object.keys(updates).length > 0) {
      supabase
        .from("profiles")
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", user.uid)
        .then(({ error }) => {
          if (error) console.error("Error updating profile:", error);
        });
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, resetPassword, updateProfile: updateProfileFn }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function getRoleDashboardPath(role: UserRole): string {
  const paths: Record<UserRole, string> = {
    admin: "/admin",
    rdc_staff: "/rdc",
    logistics: "/logistics",
    driver: "/driver",
    customer: "/customer",
  };
  return paths[role];
}
