import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { RealtimeChannel } from "@supabase/supabase-js";

interface RealtimeConfig {
  /** Supabase table name */
  table: string;
  /** React Query keys to invalidate on any change */
  queryKeys: string[][];
  /** Optional: only listen for changes matching a column value (e.g. user_id = X) */
  filter?: { column: string; value: string };
  /** Whether subscription is active (default true) */
  enabled?: boolean;
}

/**
 * Subscribe to Supabase Realtime changes on a table
 * and auto-invalidate the corresponding React Query caches.
 */
export function useRealtimeSubscription(configs: RealtimeConfig[]) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channels: RealtimeChannel[] = [];

    for (const config of configs) {
      if (config.enabled === false) continue;

      const channelName = `rt-${config.table}-${config.filter?.value ?? "all"}-${Date.now()}`;

      let pgChangesFilter: string | undefined;
      if (config.filter) {
        pgChangesFilter = `${config.filter.column}=eq.${config.filter.value}`;
      }

      const channel = supabase
        .channel(channelName)
        .on(
          "postgres_changes" as any,
          {
            event: "*",
            schema: "public",
            table: config.table,
            ...(pgChangesFilter ? { filter: pgChangesFilter } : {}),
          },
          () => {
            // Invalidate all related query keys
            for (const key of config.queryKeys) {
              queryClient.invalidateQueries({ queryKey: key });
            }
          }
        )
        .subscribe();

      channels.push(channel);
    }

    return () => {
      for (const channel of channels) {
        supabase.removeChannel(channel);
      }
    };
  }, [queryClient, JSON.stringify(configs)]);
}

/**
 * Global realtime subscriptions — call once in AppShell.
 * Subscribes to all major tables and invalidates the right React Query caches.
 */
export function useGlobalRealtimeSync(userId?: string, rdcId?: string) {
  const configs: RealtimeConfig[] = [
    // Orders — global (RLS handles scoping)
    {
      table: "orders",
      queryKeys: [["orders"]],
    },
    // Deliveries
    {
      table: "deliveries",
      queryKeys: [["deliveries"]],
    },
    // Inventory
    {
      table: "inventory",
      queryKeys: [["inventory"], ["products"]],
    },
    // Payments
    {
      table: "payments",
      queryKeys: [["payments"]],
    },
    // Notifications — scoped to current user
    {
      table: "notifications",
      queryKeys: [
        ["notifications", userId ?? ""],
        ["notifications", userId ?? "", "unread-count"],
      ],
      filter: userId ? { column: "user_id", value: userId } : undefined,
      enabled: !!userId,
    },
    // Products
    {
      table: "products",
      queryKeys: [["products"]],
    },
    // Categories
    {
      table: "categories",
      queryKeys: [["categories"]],
    },
    // Promotions
    {
      table: "promotions",
      queryKeys: [["promotions"]],
    },
    // Stock transfers
    {
      table: "stock_transfers",
      queryKeys: [["transfers"]],
    },
    // Order items
    {
      table: "order_items",
      queryKeys: [["orderItems"]],
    },
  ];

  useRealtimeSubscription(configs);
}
