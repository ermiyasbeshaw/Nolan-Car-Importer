"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { get, put } from "@/lib/api-client";
import type { PaginatedData, Lead } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, ChevronLeft, ChevronRight, Phone, Mail } from "lucide-react";
import { formatDate, formatEnum, buildQueryString } from "@/lib/utils";
import toast from "react-hot-toast";

const priorityColors: Record<string, "default" | "success" | "warning" | "destructive" | "secondary" | "info"> = {
  urgent: "destructive", high: "warning", medium: "secondary", low: "secondary",
};
const statusColors: Record<string, "default" | "success" | "warning" | "destructive" | "secondary" | "info"> = {
  new: "info", contacted: "warning", qualified: "success",
  won: "success", lost: "destructive", proposal: "secondary", negotiation: "warning",
};

export default function AdminLeadsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-leads", page, status],
    queryFn: () =>
      get<PaginatedData<Lead>>(
        `/leads${buildQueryString({ page, per_page: 20, ...(status ? { status } : {}) })}`
      ),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      put(`/leads/${id}`, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-leads"] });
      toast.success("Lead updated");
    },
  });

  const statuses = ["", "new", "contacted", "qualified", "proposal", "negotiation", "won", "lost"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Leads (CRM)</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{data?.total ?? 0} total leads</p>
        </div>
      </div>

      {/* Status filter */}
      <div className="flex flex-wrap gap-2">
        {statuses.map(s => (
          <button key={s}
            onClick={() => { setStatus(s); setPage(1); }}
            className={`rounded-full px-3 py-1 text-xs border transition-colors ${status === s ? "bg-primary text-primary-foreground border-primary" : "border-input hover:bg-muted"}`}
          >
            {s ? formatEnum(s) : "All"}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Contact</th>
              <th className="px-4 py-3 text-left font-medium hidden md:table-cell">Source</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium hidden lg:table-cell">Priority</th>
              <th className="px-4 py-3 text-left font-medium hidden xl:table-cell">Created</th>
              <th className="px-4 py-3 text-right font-medium">Quick Update</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-4 py-3"><Skeleton className="h-5 w-full" /></td></tr>
                ))
              : data?.items.map((l) => (
                  <tr key={l.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium">{l.full_name}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="flex items-center gap-1 text-xs text-muted-foreground"><Mail className="h-3 w-3" />{l.email}</span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground"><Phone className="h-3 w-3" />{l.phone}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{formatEnum(l.source)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={(statusColors[l.status] as any) ?? "secondary"}>{formatEnum(l.status)}</Badge>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <Badge variant={priorityColors[l.priority] ?? "secondary"}>{formatEnum(l.priority)}</Badge>
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell text-muted-foreground">{formatDate(l.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <select
                        defaultValue={l.status}
                        onChange={e => updateStatus.mutate({ id: l.id, status: e.target.value })}
                        className="rounded-md border bg-background px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        {["new","contacted","qualified","proposal","negotiation","won","lost"].map(s => (
                          <option key={s} value={s}>{formatEnum(s)}</option>
                        ))}
                      </select>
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
