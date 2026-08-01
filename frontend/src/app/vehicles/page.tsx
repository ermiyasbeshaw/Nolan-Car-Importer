"use client";

import { useState } from "react";
import { useVehicles } from "@/hooks/use-vehicles";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { VehicleCardSkeleton } from "@/components/vehicles/vehicle-card-skeleton";
import { VehicleFilters, type VehicleFiltersState } from "@/components/vehicles/vehicle-filters";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, SearchX, ArrowUpDown } from "lucide-react";

const SORT_OPTIONS = [
  { value: "-created_at", label: "Newest First" },
  { value: "created_at", label: "Oldest First" },
  { value: "price", label: "Price: Low to High" },
  { value: "-price", label: "Price: High to Low" },
  { value: "year", label: "Year: Oldest" },
  { value: "-year", label: "Year: Newest" },
];

export default function VehiclesPage() {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("-created_at");
  const [filters, setFilters] = useState<VehicleFiltersState>({});

  const { data, isLoading, isError } = useVehicles({
    page,
    per_page: 12,
    status: "available",
    sort,
    ...filters,
  });

  const totalPages = data?.total_pages ?? 1;

  const handleFiltersChange = (newFilters: VehicleFiltersState) => {
    setFilters(newFilters);
    setPage(1);
  };

  const handleReset = () => {
    setFilters({});
    setPage(1);
  };

  return (
    <main className="min-h-screen px-4 py-10 max-w-8xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Available Vehicles</h1>
        <p className="text-muted-foreground mt-1">
          {isLoading ? "Loading..." : `${data?.total ?? 0} vehicles found`}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-8">
        {/* Sidebar filters */}
        <aside className="md:self-start md:sticky md:top-20">
          <VehicleFilters
            filters={filters}
            onChange={handleFiltersChange}
            onReset={handleReset}
          />
        </aside>

        {/* Results */}
        <div>
          {/* Sort bar */}
          <div className="flex items-center justify-between mb-5">
            <p className="text-sm text-muted-foreground">
              {data ? `Showing ${Math.min((page - 1) * 12 + 1, data.total)}–${Math.min(page * 12, data.total)} of ${data.total}` : ""}
            </p>
            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
              <select
                value={sort}
                onChange={e => { setSort(e.target.value); setPage(1); }}
                className="rounded-md border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {isLoading
              ? Array.from({ length: 12 }).map((_, i) => <VehicleCardSkeleton key={i} />)
              : isError
              ? (
                <div className="col-span-full flex flex-col items-center gap-4 py-20 text-muted-foreground">
                  <SearchX className="h-12 w-12" />
                  <p className="text-lg">Failed to load vehicles.</p>
                </div>
              )
              : data?.items.length === 0
              ? (
                <div className="col-span-full flex flex-col items-center gap-4 py-20 text-muted-foreground">
                  <SearchX className="h-12 w-12" />
                  <p className="text-lg">No vehicles match your filters.</p>
                  <Button variant="outline" onClick={handleReset}>Clear Filters</Button>
                </div>
              )
              : data?.items.map(v => <VehicleCard key={v.id} vehicle={v} />)
            }
          </div>

          {/* Pagination */}
          {!isLoading && totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <Button
                variant="outline" size="icon"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const p = page <= 3 ? i + 1 : page - 2 + i;
                if (p < 1 || p > totalPages) return null;
                return (
                  <Button
                    key={p}
                    variant={p === page ? "default" : "outline"}
                    size="icon"
                    className="h-9 w-9"
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </Button>
                );
              })}
              <Button
                variant="outline" size="icon"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
