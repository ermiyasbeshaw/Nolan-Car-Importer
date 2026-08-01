"use client";

import { useState } from "react";
import { useReservations, useCancelReservation } from "@/hooks/use-reservations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Car, ChevronLeft, ChevronRight } from "lucide-react";
import { formatDate, formatEnum } from "@/lib/utils";
import Link from "next/link";

const statusVariant: Record<string, "default" | "success" | "warning" | "destructive" | "secondary"> = {
  confirmed: "success", pending: "warning", cancelled: "destructive",
  completed: "secondary", expired: "secondary",
};

export default function ReservationsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useReservations(page);
  const cancel = useCancelReservation();

  return (
    <main className="min-h-screen px-4 py-10 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">My Reservations</h1>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : data?.items.length === 0 ? (
        <div className="rounded-xl border p-12 text-center text-muted-foreground">
          <Car className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg mb-4">No reservations yet.</p>
          <Button asChild><Link href="/vehicles">Browse Vehicles</Link></Button>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {data?.items.map((r) => (
              <div key={r.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border bg-card p-5">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <p className="font-mono text-sm font-semibold">{r.reservation_number}</p>
                    <Badge variant={statusVariant[r.status] ?? "secondary"}>{formatEnum(r.status)}</Badge>
                  </div>
                  {r.vehicle && (
                    <p className="text-sm text-muted-foreground">
                      {(r.vehicle as any).year} {(r.vehicle as any).brand?.name} {(r.vehicle as any).model?.name}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">Created {formatDate(r.created_at)}</p>
                  {r.expires_at && r.status === "pending" && (
                    <p className="text-xs text-yellow-600 mt-0.5">Expires {formatDate(r.expires_at)}</p>
                  )}
                </div>
                {(r.status === "pending" || r.status === "confirmed") && (
                  <Button
                    variant="outline" size="sm"
                    onClick={() => cancel.mutate(r.id)}
                    disabled={cancel.isPending}
                    className="text-destructive border-destructive/40 hover:bg-destructive/10"
                  >
                    Cancel
                  </Button>
                )}
              </div>
            ))}
          </div>

          {(data?.total_pages ?? 1) > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <Button variant="outline" size="icon" onClick={() => setPage(p => p - 1)} disabled={page === 1}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm text-muted-foreground">Page {page} of {data?.total_pages}</span>
              <Button variant="outline" size="icon" onClick={() => setPage(p => p + 1)} disabled={page === data?.total_pages}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
