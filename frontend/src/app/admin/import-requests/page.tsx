"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { get, put } from "@/lib/api-client";
import type { PaginatedData, ImportRequest } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight, DollarSign } from "lucide-react";
import { formatDate, formatEnum, formatPrice, buildQueryString } from "@/lib/utils";
import toast from "react-hot-toast";

const statusVariant: Record<string, "default" | "success" | "warning" | "destructive" | "secondary" | "info"> = {
  approved: "success", quoted: "info", in_progress: "warning",
  completed: "success", cancelled: "destructive", rejected: "destructive",
  pending: "secondary", reviewing: "warning",
};

export default function AdminImportRequestsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [quotePrice, setQuotePrice] = useState("");
  const [adminResponse, setAdminResponse] = useState("");
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-import-requests", page, statusFilter],
    queryFn: () =>
      get<PaginatedData<ImportRequest>>(
        `/import-requests${buildQueryString({ page, per_page: 20, ...(statusFilter ? { status: statusFilter } : {}) })}`
      ),
  });

  const update = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: object }) =>
      put(`/import-requests/${id}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-import-requests"] });
      setSelectedId(null);
      setQuotePrice("");
      setAdminResponse("");
      toast.success("Import request updated");
    },
    onError: (e: any) => toast.error(e?.response?.data?.error?.message ?? "Update failed"),
  });

  const statuses = ["", "pending", "reviewing", "quoted", "approved", "in_progress", "completed", "cancelled", "rejected"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Import Requests</h1>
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
              <th className="px-4 py-3 text-left font-medium">Ref #</th>
              <th className="px-4 py-3 text-left font-medium">Vehicle</th>
              <th className="px-4 py-3 text-left font-medium hidden md:table-cell">Budget</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium hidden xl:table-cell">Date</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-4 py-3"><Skeleton className="h-5 w-full" /></td></tr>
                ))
              : data?.items.map((r) => (
                  <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs">{r.request_number}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{r.year} {r.brand} {r.model}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">{formatPrice(r.budget, r.currency)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={(statusVariant[r.status] as any) ?? "secondary"}>{formatEnum(r.status)}</Badge>
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell text-muted-foreground">{formatDate(r.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {r.status === "pending" && (
                          <Button size="sm" variant="outline" className="h-7 text-xs"
                            onClick={() => update.mutate({ id: r.id, payload: { status: "reviewing" } })}>
                            Start Review
                          </Button>
                        )}
                        {["reviewing", "pending"].includes(r.status) && (
                          <Button size="sm" className="h-7 text-xs"
                            onClick={() => setSelectedId(r.id)}>
                            <DollarSign className="mr-1 h-3 w-3" />Quote
                          </Button>
                        )}
                      </div>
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

      {/* Quote modal */}
      {selectedId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-card p-6 shadow-xl">
            <h3 className="text-lg font-semibold mb-4">Submit Quote</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Quoted Price (USD)</label>
                <input
                  type="number"
                  placeholder="45000"
                  value={quotePrice}
                  onChange={e => setQuotePrice(e.target.value)}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Message to Customer</label>
                <textarea
                  rows={3}
                  placeholder="We have found a match for your request..."
                  value={adminResponse}
                  onChange={e => setAdminResponse(e.target.value)}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setSelectedId(null)}>Cancel</Button>
                <Button className="flex-1" loading={update.isPending}
                  onClick={() => update.mutate({
                    id: selectedId!,
                    payload: {
                      status: "quoted",
                      quoted_price: parseFloat(quotePrice),
                      quoted_currency: "USD",
                      admin_response: adminResponse,
                    }
                  })}>
                  Send Quote
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
