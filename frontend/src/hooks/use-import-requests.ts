"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { get, post } from "@/lib/api-client";
import toast from "react-hot-toast";
import type { PaginatedData, ImportRequest } from "@/types";
import { buildQueryString } from "@/lib/utils";

export const importKeys = {
  all: ["import-requests"] as const,
  list: (filters?: object) => [...importKeys.all, "list", filters] as const,
  detail: (id: string) => [...importKeys.all, "detail", id] as const,
};

export function useImportRequests(page = 1, status?: string) {
  return useQuery({
    queryKey: importKeys.list({ page, status }),
    queryFn: () =>
      get<PaginatedData<ImportRequest>>(
        `/import-requests${buildQueryString({ page, per_page: 20, status })}`
      ),
  });
}

export function useCancelImportRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => post(`/import-requests/${id}/cancel`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: importKeys.all });
      toast.success("Import request cancelled");
    },
    onError: (e: any) => toast.error(e?.response?.data?.error?.message ?? "Failed to cancel"),
  });
}
