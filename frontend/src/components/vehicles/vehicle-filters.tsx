"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { get } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal, X } from "lucide-react";
import type { Brand, Category } from "@/types";

export interface VehicleFiltersState {
  brand_id?: string;
  year_min?: number;
  year_max?: number;
  price_min?: number;
  price_max?: number;
  transmission?: string;
  fuel_type?: string;
  body_type?: string;
  condition?: string;
  search?: string;
}

interface Props {
  filters: VehicleFiltersState;
  onChange: (filters: VehicleFiltersState) => void;
  onReset: () => void;
}

const transmissions = ["automatic", "manual", "cvt", "semi_automatic"];
const fuelTypes = ["gasoline", "diesel", "hybrid", "electric", "plugin_hybrid"];
const bodyTypes = ["sedan", "suv", "hatchback", "coupe", "truck", "van", "minivan", "wagon"];
const conditions = ["excellent", "very_good", "good", "fair"];

function formatLabel(v: string) {
  return v.split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

export function VehicleFilters({ filters, onChange, onReset }: Props) {
  const [open, setOpen] = useState(false);

  const { data: brands } = useQuery({
    queryKey: ["brands"],
    queryFn: () => get<Brand[]>("/brands"),
    staleTime: Infinity,
  });

  const activeCount = Object.values(filters).filter(v => v !== undefined && v !== "").length;

  const update = (key: keyof VehicleFiltersState, value: string | number | undefined) => {
    onChange({ ...filters, [key]: value || undefined });
  };

  const selectClass = "w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary";
  const inputClass = selectClass;

  return (
    <div>
      {/* Toggle button (mobile) */}
      <Button
        variant="outline"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 md:hidden mb-4"
      >
        <SlidersHorizontal className="h-4 w-4" />
        Filters
        {activeCount > 0 && (
          <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs">{activeCount}</span>
        )}
      </Button>

      <div className={`${open ? "block" : "hidden"} md:block`}>
        <div className="rounded-2xl border bg-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Filters {activeCount > 0 && <span className="text-primary">({activeCount})</span>}</h3>
            {activeCount > 0 && (
              <button onClick={onReset} className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1">
                <X className="h-3 w-3" /> Clear all
              </button>
            )}
          </div>

          {/* Search */}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">SEARCH</label>
            <input
              type="text"
              placeholder="Color, engine, features..."
              value={filters.search ?? ""}
              onChange={e => update("search", e.target.value)}
              className={inputClass}
            />
          </div>

          {/* Brand */}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">BRAND</label>
            <select
              value={filters.brand_id ?? ""}
              onChange={e => update("brand_id", e.target.value)}
              className={selectClass}
            >
              <option value="">All Brands</option>
              {brands?.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>

          {/* Year */}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">YEAR</label>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" placeholder="From" min="1990" max="2030"
                value={filters.year_min ?? ""} onChange={e => update("year_min", Number(e.target.value) || undefined)}
                className={inputClass} />
              <input type="number" placeholder="To" min="1990" max="2030"
                value={filters.year_max ?? ""} onChange={e => update("year_max", Number(e.target.value) || undefined)}
                className={inputClass} />
            </div>
          </div>

          {/* Price */}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">PRICE (USD)</label>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" placeholder="Min" min="0"
                value={filters.price_min ?? ""} onChange={e => update("price_min", Number(e.target.value) || undefined)}
                className={inputClass} />
              <input type="number" placeholder="Max" min="0"
                value={filters.price_max ?? ""} onChange={e => update("price_max", Number(e.target.value) || undefined)}
                className={inputClass} />
            </div>
          </div>

          {/* Transmission */}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">TRANSMISSION</label>
            <select value={filters.transmission ?? ""} onChange={e => update("transmission", e.target.value)} className={selectClass}>
              <option value="">Any</option>
              {transmissions.map(t => <option key={t} value={t}>{formatLabel(t)}</option>)}
            </select>
          </div>

          {/* Fuel */}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">FUEL TYPE</label>
            <select value={filters.fuel_type ?? ""} onChange={e => update("fuel_type", e.target.value)} className={selectClass}>
              <option value="">Any</option>
              {fuelTypes.map(t => <option key={t} value={t}>{formatLabel(t)}</option>)}
            </select>
          </div>

          {/* Body */}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">BODY TYPE</label>
            <select value={filters.body_type ?? ""} onChange={e => update("body_type", e.target.value)} className={selectClass}>
              <option value="">Any</option>
              {bodyTypes.map(t => <option key={t} value={t}>{formatLabel(t)}</option>)}
            </select>
          </div>

          {/* Condition */}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">CONDITION</label>
            <select value={filters.condition ?? ""} onChange={e => update("condition", e.target.value)} className={selectClass}>
              <option value="">Any</option>
              {conditions.map(c => <option key={c} value={c}>{formatLabel(c)}</option>)}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
