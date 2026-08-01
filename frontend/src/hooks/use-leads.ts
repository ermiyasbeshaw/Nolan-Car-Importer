"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { get, post, put, del } from "@/lib/api-client";
import toast from "react-hot-toast";
import type { PaginatedData, Lead } from "@/types";
import { buildQueryString } from "@/lib/utils";

export const leadKeys = {
  all: ["leads"] as const,
  list: (filters?: object) => [...leadKeys.all, "list", filters] as const,
  detail: (id: string) => [...leadKeys.all, "detail", id] as const,
};

export function useLeads(page = 1, status?: string, search?: string) {
  return useQuery({
    queryKey: leadKeys.list({ page, status, search }),
    queryFn: () =>
      get<PaginatedData<Lead>>(
        `/leads${buildQueryString({ page, per_page: 20, status, search })}`
      ),
  });
}

export function useLead(id: string) {
  return useQuery({
    queryKey: leadKeys.detail(id),
    queryFn: () => get<Lead>(`/leads/${id}`),
    enabled: !!id,
  });
}

export function useCreateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Lead>) => post<Lead>("/leads", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: leadKeys.all });
      toast.success("Lead created");
    },
    onError: (e: any) => toast.error(e?.response?.data?.error?.message ?? "Failed to create lead"),
  });
}

export function useUpdateLead(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Lead>) => put<Lead>(`/leads/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: leadKeys.all });
      toast.success("Lead updated");
    },
    onError: (e: any) => toast.error(e?.response?.data?.error?.message ?? "Update failed"),
  });
}

export function useAddLeadNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, note, note_type }: { id: string; note: string; note_type?: string }) =>
      post(`/leads/${id}/notes`, { note, note_type: note_type ?? "note" }),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: leadKeys.detail(id) });
      toast.success("Note added");
    },
    onError: () => toast.error("Failed to add note"),
  });
}
