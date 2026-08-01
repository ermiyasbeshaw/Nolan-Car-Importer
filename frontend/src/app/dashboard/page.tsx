"use client";

import { useAuthStore } from "@/store/auth-store";
import { useQuery } from "@tanstack/react-query";
import { get } from "@/lib/api-client";
import type { PaginatedData, Reservation, ImportRequest, Notification } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Car, FileText, Bell, User } from "lucide-react";
import { formatDate, formatEnum } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";

function StatCard({ icon: Icon, label, value, href }: { icon: React.ElementType; label: string; value: number | string; href: string }) {
  return (
    <Link href={href} className="flex items-center gap-4 rounded-2xl border bg-card p-5 hover:shadow-md transition-shadow">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </Link>
  );
}

export default function CustomerDashboardPage() {
  const { user } = useAuthStore();

  const { data: reservations, isLoading: loadingRes } = useQuery({
    queryKey: ["my-reservations"],
    queryFn: () => get<PaginatedData<Reservation>>("/reservations?per_page=5"),
  });

  const { data: importRequests, isLoading: loadingImport } = useQuery({
    queryKey: ["my-import-requests"],
    queryFn: () => get<PaginatedData<ImportRequest>>("/import-requests?per_page=5"),
  });

  const { data: notificationsData } = useQuery({
    queryKey: ["notifications-count"],
    queryFn: () => get<{ count: number }>("/notifications/unread-count"),
  });

  return (
    <main className="min-h-screen px-4 py-10 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">My Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back, {user?.first_name}!
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard icon={Car} label="Reservations" value={reservations?.total ?? 0} href="/dashboard/reservations" />
        <StatCard icon={FileText} label="Import Requests" value={importRequests?.total ?? 0} href="/dashboard/import-requests" />
        <StatCard icon={Bell} label="Unread Alerts" value={notificationsData?.count ?? 0} href="/dashboard/notifications" />
        <StatCard icon={User} label="Profile" value="View" href="/dashboard/profile" />
      </div>

      {/* Recent Reservations */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Recent Reservations</h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/reservations">View all</Link>
          </Button>
        </div>
        {loadingRes ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-lg" />)}
          </div>
        ) : reservations?.items.length === 0 ? (
          <div className="rounded-xl border p-8 text-center text-muted-foreground">
            <Car className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p>No reservations yet.</p>
            <Button asChild className="mt-4" size="sm"><Link href="/vehicles">Browse Vehicles</Link></Button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Reference</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {reservations?.items.map((r) => (
                  <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs">{r.reservation_number}</td>
                    <td className="px-4 py-3">
                      <Badge variant={r.status === "confirmed" ? "success" : r.status === "cancelled" ? "destructive" : "secondary"}>
                        {formatEnum(r.status)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
