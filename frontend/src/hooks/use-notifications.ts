"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { get, patch, post } from "@/lib/api-client";
import toast from "react-hot-toast";
import type { PaginatedData, Notification } from "@/types";

export const notifKeys = {
  all: ["notifications"] as const,
  list: (unreadOnly?: boolean) => [...notifKeys.all, "list", unreadOnly] as const,
  count: () => [...notifKeys.all, "count"] as const,
};

export function useNotifications(page = 1, unreadOnly = false) {
  return useQuery({
    queryKey: notifKeys.list(unreadOnly),
    queryFn: () =>
      get<PaginatedData<Notification>>(
        `/notifications?page=${page}&per_page=20&unread_only=${unreadOnly}`
      ),
  });
}

export function useUnreadCount() {
  return useQuery({
    queryKey: notifKeys.count(),
    queryFn: () => get<{ count: number }>("/notifications/unread-count"),
    refetchInterval: 30_000,
  });
}

export function useMarkAsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => patch(`/notifications/${id}/read`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: notifKeys.all });
    },
  });
}

export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => post("/notifications/read-all"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: notifKeys.all });
      toast.success("All notifications marked as read");
    },
  });
}
