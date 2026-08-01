"use client";

import { useQuery } from "@tanstack/react-query";
import { get } from "@/lib/api-client";
import { Skeleton } from "@/components/ui/skeleton";
import { Car, Users, FileText, TrendingUp, DollarSign, Clock } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

interface DashboardStats {
  vehicles: { total: number; available: number; sold: number };
  reservations: { pending: number };
  users: { total: number };
  leads: { new: number };
  revenue: { total: number; currency: string };
}

interface InventoryBreakdown {
  status_breakdown: Record<string, number>;
}

function KPICard({
  icon: Icon, label, value, sub, color = "text-primary",
}: { icon: React.ElementType; label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div className="rounded-2xl border bg-card p-5 flex items-start gap-4">
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-muted ${color}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold mt-0.5">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: () => get<DashboardStats>("/analytics/dashboard"),
    refetchInterval: 60_000,
  });

  const { data: inventory } = useQuery({
    queryKey: ["admin-inventory-stats"],
    queryFn: () => get<InventoryBreakdown>("/analytics/inventory"),
  });

  const inventoryChartData = Object.entries(inventory?.status_breakdown ?? {}).map(([key, val]) => ({
    status: key.replace(/_/g, " "),
    count: val,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your business metrics.</p>
      </div>

      {/* KPIs */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
          <KPICard icon={Car} label="Total Vehicles" value={stats?.vehicles.total ?? 0} sub={`${stats?.vehicles.available} available`} />
          <KPICard icon={Car} label="Vehicles Sold" value={stats?.vehicles.sold ?? 0} color="text-green-600" />
          <KPICard icon={Clock} label="Pending Reservations" value={stats?.reservations.pending ?? 0} color="text-yellow-600" />
          <KPICard icon={Users} label="Total Users" value={stats?.users.total ?? 0} />
          <KPICard icon={FileText} label="New Leads" value={stats?.leads.new ?? 0} color="text-blue-600" />
          <KPICard
            icon={DollarSign}
            label="Total Revenue"
            value={formatPrice(stats?.revenue.total ?? 0, stats?.revenue.currency ?? "USD")}
            color="text-primary"
          />
        </div>
      )}

      {/* Inventory chart */}
      <div className="rounded-2xl border bg-card p-6">
        <h2 className="text-lg font-semibold mb-6">Inventory by Status</h2>
        {inventoryChartData.length === 0 ? (
          <Skeleton className="h-48 w-full rounded-lg" />
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={inventoryChartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="status" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
