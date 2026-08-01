"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { get, post, patch } from "@/lib/api-client";
import toast from "react-hot-toast";
import type { PaginatedData, Reservation } from "@/types";
import { buildQueryString } from "@/lib/utils";

export const reservationKeys = {
  all: ["reservations"] as const,
  list: (filters?: object) => [...reservationKeys.all, "list", filters] as const,
  detail: (id: string) => [...reservationKeys.all, "detail", id] as const,
};

export function useReservations(page = 1, status?: string) {
  return useQuery({
    queryKey: reservationKeys.list({ page, status }),
    queryFn: () =>
      get<PaginatedData<Reservation>>(
        `/reservations${buildQueryString({ page, per_page: 20, status })}`
      ),
  });
}

export function useReservation(id: string) {
  return useQuery({
    queryKey: reservationKeys.detail(id),
    queryFn: () => get<Reservation>(`/reservations/${id}`),
    enabled: !!id,
  });
}

export function useCancelReservation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => post(`/reservations/${id}/cancel`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: reservationKeys.all });
      toast.success("Reservation cancelled");
    },
    onError: (e: any) => toast.error(e?.response?.data?.error?.message ?? "Failed to cancel"),
  });
}
