"use client";

import { useState } from "react";
import Link from "next/link";
import { useVehicles, useDeleteVehicle } from "@/hooks/use-vehicles";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Pencil, Trash2, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { formatPrice, formatEnum, formatDate } from "@/lib/utils";
import type { Vehicle } from "@/types";

const statusVariant: Record<string, "default" | "success" | "warning" | "destructive" | "secondary" | "info"> = {
  available: "success", reserved: "warning", sold: "secondary",
  delivered: "secondary", auction: "info", shipping: "info",
};

export default function AdminVehiclesPage() {
  const [page, setPage] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState<Vehicle | null>(null);
  const { data, isLoading } = useVehicles({ page, per_page: 20 });
  const deleteMutation = useDeleteVehicle();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Vehicles</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{data?.total ?? 0} total vehicles</p>
        </div>
        <Button asChild>
          <Link href="/admin/vehicles/new"><Plus className="mr-2 h-4 w-4" />Add Vehicle</Link>
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Vehicle</th>
              <th className="px-4 py-3 text-left font-medium hidden md:table-cell">Year</th>
              <th className="px-4 py-3 text-left font-medium hidden lg:table-cell">Price</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium hidden xl:table-cell">Added</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading
              ? Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-4 py-3"><Skeleton className="h-5 w-full" /></td></tr>
                ))
              : data?.items.map((v) => (
                  <tr key={v.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium">{v.brand.name} {v.model.name}</p>
                        <p className="text-xs text-muted-foreground">{v.vin}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">{v.year}</td>
                    <td className="px-4 py-3 hidden lg:table-cell font-medium">{formatPrice(v.price, v.currency)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={(statusVariant[v.status] as any) ?? "secondary"}>{formatEnum(v.status)}</Badge>
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell text-muted-foreground">{formatDate(v.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button asChild variant="ghost" size="icon" className="h-8 w-8">
                          <Link href={`/vehicles/${v.slug}`}><Eye className="h-4 w-4" /></Link>
                        </Button>
                        <Button asChild variant="ghost" size="icon" className="h-8 w-8">
                          <Link href={`/admin/vehicles/${v.id}/edit`}><Pencil className="h-4 w-4" /></Link>
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10"
                          onClick={() => setConfirmDelete(v)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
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

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-card p-6 shadow-xl">
            <h3 className="text-lg font-semibold mb-2">Delete Vehicle?</h3>
            <p className="text-sm text-muted-foreground mb-6">
              This will soft-delete <strong>{confirmDelete.brand.name} {confirmDelete.model.name}</strong>. This action can be reversed from the database.
            </p>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setConfirmDelete(null)}>Cancel</Button>
              <Button variant="destructive" className="flex-1" loading={deleteMutation.isPending}
                onClick={() => { deleteMutation.mutate(confirmDelete.id); setConfirmDelete(null); }}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
