import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

/**
 * Lightweight query that only fetches the unread count for the notification bell.
 * Automatically kept fresh by the global realtime subscription on the notifications table.
 */
export function useUnreadNotificationCount(userId: string | undefined) {
  return useQuery({
    queryKey: ["notifications", userId ?? "", "unread-count"],
    queryFn: async () => {
      if (!userId) return 0;
      const { count, error } = await supabase
        .from("notifications")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("is_read", false);
      if (error) throw error;
      return count ?? 0;
    },
    enabled: !!userId,
  });
}
