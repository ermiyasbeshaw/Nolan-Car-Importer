"use client";

import { useNotifications, useMarkAsRead, useMarkAllRead } from "@/hooks/use-notifications";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { timeAgo, cn } from "@/lib/utils";

const typeColors: Record<string, string> = {
  success: "bg-green-100 text-green-700 dark:bg-green-900/40",
  warning: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40",
  error: "bg-red-100 text-red-700 dark:bg-red-900/40",
  info: "bg-blue-100 text-blue-700 dark:bg-blue-900/40",
};

export default function NotificationsPage() {
  const { data, isLoading } = useNotifications(1, false);
  const markRead = useMarkAsRead();
  const markAll = useMarkAllRead();

  return (
    <main className="min-h-screen px-4 py-10 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Notifications</h1>
        {(data?.items.some(n => !n.is_read)) && (
          <Button variant="outline" size="sm" onClick={() => markAll.mutate()} disabled={markAll.isPending}>
            <CheckCheck className="mr-2 h-4 w-4" />Mark all read
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : data?.items.length === 0 ? (
        <div className="rounded-xl border p-12 text-center text-muted-foreground">
          <Bell className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg">No notifications yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {data?.items.map((n) => (
            <div
              key={n.id}
              className={cn(
                "flex items-start gap-4 rounded-xl border p-4 cursor-pointer transition-colors",
                !n.is_read ? "bg-muted/60 border-primary/20" : "bg-card"
              )}
              onClick={() => !n.is_read && markRead.mutate(n.id)}
            >
              <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm", typeColors[n.notification_type] ?? typeColors.info)}>
                <Bell className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={cn("text-sm font-medium", !n.is_read && "font-semibold")}>{n.title}</p>
                  {!n.is_read && <span className="mt-1 h-2 w-2 rounded-full bg-primary shrink-0" />}
                </div>
                <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                <p className="text-xs text-muted-foreground mt-1">{timeAgo(n.created_at)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
