"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { get, patch } from "@/lib/api-client";
import type { PaginatedData, Reservation } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatDate, formatEnum, buildQueryString } from "@/lib/utils";
import toast from "react-hot-toast";

const statusVariant: Record<string, string> = {
  confirmed: "success", pending: "warning", cancelled: "destructive",
  completed: "secondary", expired: "secondary",
};

export default function AdminReservationsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-reservations", page, statusFilter],
    queryFn: () =>
      get<PaginatedData<Reservation>>(
        `/reservations${buildQueryString({ page, per_page: 20, ...(statusFilter ? { status: statusFilter } : {}) })}`
      ),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      patch(`/reservations/${id}/status`, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-reservations"] }); toast.success("Status updated"); },
    onError: (e: any) => toast.error(e?.response?.data?.error?.message ?? "Update failed"),
  });

  const statuses = ["", "pending", "confirmed", "cancelled", "completed", "expired"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reservations</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{data?.total ?? 0} total</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {statuses.map(s => (
          <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
            className={`rounded-full px-3 py-1 text-xs border transition-colors ${statusFilter === s ? "bg-primary text-primary-foreground border-primary" : "border-input hover:bg-muted"}`}
          >
            {s ? formatEnum(s) : "All"}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Reference</th>
              <th className="px-4 py-3 text-left font-medium hidden md:table-cell">Customer</th>
              <th className="px-4 py-3 text-left font-medium hidden lg:table-cell">Vehicle</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium hidden xl:table-cell">Date</th>
              <th className="px-4 py-3 text-right font-medium">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-4 py-3"><Skeleton className="h-5 w-full" /></td></tr>
                ))
              : data?.items.map((r) => (
                  <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-semibold">{r.reservation_number}</td>
                    <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">
                      {(r as any).user ? `${(r as any).user.full_name}` : "—"}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">
                      {(r as any).vehicle ? `${(r as any).vehicle.year} ${(r as any).vehicle.brand?.name}` : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={(statusVariant[r.status] as any) ?? "secondary"}>{formatEnum(r.status)}</Badge>
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell text-muted-foreground">{formatDate(r.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      {r.status === "pending" && (
                        <div className="flex items-center justify-end gap-1">
                          <Button size="sm" variant="outline" className="text-green-600 border-green-200 hover:bg-green-50 h-7 text-xs"
                            onClick={() => updateStatus.mutate({ id: r.id, status: "confirmed" })}>
                            Confirm
                          </Button>
                          <Button size="sm" variant="outline" className="text-destructive border-destructive/20 hover:bg-destructive/10 h-7 text-xs"
                            onClick={() => updateStatus.mutate({ id: r.id, status: "cancelled" })}>
                            Cancel
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
            }
          </tbody>
        </table>
      </div>

      {(data?.total_pages ?? 1) > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="icon" onClick={() => setPage(p => p - 1)} disabled={page === 1}><ChevronLeft className="h-4 w-4" /></Button>
          <span className="text-sm text-muted-foreground">Page {page} of {data?.total_pages}</span>
          <Button variant="outline" size="icon" onClick={() => setPage(p => p + 1)} disabled={page === data?.total_pages}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      )}
    </div>
  );
}
