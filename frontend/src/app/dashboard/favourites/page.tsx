"use client";

import { useVehicleStore } from "@/store/vehicle-store";
import { useQuery } from "@tanstack/react-query";
import { get } from "@/lib/api-client";
import type { Vehicle } from "@/types";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { VehicleCardSkeleton } from "@/components/vehicles/vehicle-card-skeleton";
import { Heart, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function FavouritesPage() {
  const { favourites, removeFavourite } = useVehicleStore();

  const { data: vehicles, isLoading } = useQuery({
    queryKey: ["favourite-vehicles", favourites],
    queryFn: async () => {
      if (favourites.length === 0) return [];
      const results = await Promise.allSettled(
        favourites.map((id) => get<Vehicle>(`/vehicles/${id}`))
      );
      return results
        .filter((r): r is PromiseFulfilledResult<Vehicle> => r.status === "fulfilled")
        .map((r) => r.value);
    },
    enabled: favourites.length > 0,
  });

  return (
    <main className="min-h-screen px-4 py-10 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Saved Vehicles</h1>
          <p className="text-muted-foreground mt-1">{favourites.length} saved vehicle{favourites.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      {favourites.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
          <Heart className="h-16 w-16 mb-4 opacity-20" />
          <p className="text-lg mb-2">No saved vehicles yet.</p>
          <p className="text-sm mb-8">Browse our inventory and save vehicles you like.</p>
          <Button asChild>
            <Link href="/vehicles">Browse Vehicles <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: favourites.length }).map((_, i) => <VehicleCardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {vehicles?.map((v) => <VehicleCard key={v.id} vehicle={v} />)}
        </div>
      )}
    </main>
  );
}
