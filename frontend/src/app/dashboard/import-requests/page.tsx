"use client";

import { useState } from "react";
import { useImportRequests, useCancelImportRequest } from "@/hooks/use-import-requests";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Plus } from "lucide-react";
import { formatDate, formatEnum, formatPrice } from "@/lib/utils";
import Link from "next/link";

const statusVariant: Record<string, "default" | "success" | "warning" | "destructive" | "secondary" | "info"> = {
  approved: "success", quoted: "info", in_progress: "warning",
  completed: "success", cancelled: "destructive", rejected: "destructive",
  pending: "secondary", reviewing: "warning",
};

export default function ImportRequestsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useImportRequests(page);
  const cancel = useCancelImportRequest();

  return (
    <main className="min-h-screen px-4 py-10 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Import Requests</h1>
        <Button asChild><Link href="/import-request"><Plus className="mr-2 h-4 w-4" />New Request</Link></Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
      ) : data?.items.length === 0 ? (
        <div className="rounded-xl border p-12 text-center text-muted-foreground">
          <FileText className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg mb-4">No import requests yet.</p>
          <Button asChild><Link href="/import-request">Submit Request</Link></Button>
        </div>
      ) : (
        <div className="space-y-4">
          {data?.items.map((r) => (
            <div key={r.id} className="rounded-xl border bg-card p-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <p className="font-mono text-sm font-semibold">{r.request_number}</p>
                    <Badge variant={(statusVariant[r.status] as any) ?? "secondary"}>{formatEnum(r.status)}</Badge>
                  </div>
                  <p className="font-semibold">{r.year} {r.brand} {r.model}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Budget: {formatPrice(r.budget, r.currency)}
                  </p>
                  {r.quoted_price && (
                    <p className="text-sm text-green-600 mt-1 font-medium">
                      Quoted: {formatPrice(r.quoted_price, r.quoted_currency)}
                      {r.estimated_delivery && ` · ETA: ${r.estimated_delivery}`}
                    </p>
                  )}
                  {r.admin_response && (
                    <p className="text-sm text-muted-foreground mt-2 italic">"{r.admin_response}"</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">Submitted {formatDate(r.created_at)}</p>
                </div>
                {["pending","reviewing","quoted"].includes(r.status) && (
                  <Button variant="outline" size="sm" className="text-destructive border-destructive/40 hover:bg-destructive/10"
                    onClick={() => cancel.mutate(r.id)} disabled={cancel.isPending}>
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
