"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { get } from "@/lib/api-client";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";

const COLORS = ["#f97316", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];

export default function AdminAnalyticsPage() {
  const [range, setRange] = useState("30");

  const { data: dashboard, isLoading: loadingDash } = useQuery({
    queryKey: ["analytics-dashboard"],
    queryFn: () => get<any>("/analytics/dashboard"),
  });

  const { data: inventory, isLoading: loadingInv } = useQuery({
    queryKey: ["analytics-inventory"],
    queryFn: () => get<any>("/analytics/inventory"),
  });

  const inventoryPieData = Object.entries(inventory?.status_breakdown ?? {}).map(([name, value]) => ({
    name: name.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
    value,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Business performance insights</p>
      </div>

      {/* KPI cards */}
      {loadingDash ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Revenue", value: formatPrice(dashboard?.revenue?.total ?? 0, "USD"), color: "text-primary" },
            { label: "Vehicles Sold", value: dashboard?.vehicles?.sold ?? 0, color: "text-green-600" },
            { label: "New Leads", value: dashboard?.leads?.new ?? 0, color: "text-blue-600" },
            { label: "Pending Reservations", value: dashboard?.reservations?.pending ?? 0, color: "text-yellow-600" },
          ].map(({ label, value, color }) => (
            <div key={label} className="rounded-2xl border bg-card p-5">
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inventory by Status - Bar */}
        <div className="rounded-2xl border bg-card p-6">
          <h2 className="font-semibold text-lg mb-6">Inventory by Status</h2>
          {loadingInv ? <Skeleton className="h-48 w-full rounded-lg" /> : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={Object.entries(inventory?.status_breakdown ?? {}).map(([k, v]) => ({ status: k.replace(/_/g, " "), count: v }))}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Inventory Pie */}
        <div className="rounded-2xl border bg-card p-6">
          <h2 className="font-semibold text-lg mb-6">Inventory Distribution</h2>
          {loadingInv || inventoryPieData.length === 0 ? (
            <Skeleton className="h-48 w-full rounded-lg" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={inventoryPieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {inventoryPieData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Summary table */}
      <div className="rounded-2xl border bg-card p-6">
        <h2 className="font-semibold text-lg mb-4">Quick Summary</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 text-center">
          {[
            { label: "Total Vehicles", value: dashboard?.vehicles?.total ?? 0 },
            { label: "Available", value: dashboard?.vehicles?.available ?? 0 },
            { label: "Sold", value: dashboard?.vehicles?.sold ?? 0 },
            { label: "Total Users", value: dashboard?.users?.total ?? 0 },
            { label: "New Leads", value: dashboard?.leads?.new ?? 0 },
          ].map(({ label, value }) => (
            <div key={label} className="rounded-xl bg-muted/50 p-4">
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs text-muted-foreground mt-1">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
