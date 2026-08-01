"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useFeaturedVehicles } from "@/hooks/use-vehicles";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { VehicleCardSkeleton } from "@/components/vehicles/vehicle-card-skeleton";
import { Button } from "@/components/ui/button";

export function FeaturedVehicles() {
  const { data: vehicles, isLoading } = useFeaturedVehicles(8);

  if (!isLoading && (!vehicles || vehicles.length === 0)) return null;

  return (
    <section className="py-20 px-4 bg-muted/20">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-2">
              Hand-picked for you
            </p>
            <h2 className="text-3xl font-bold">Featured Vehicles</h2>
          </div>
          <Button asChild variant="ghost" className="hidden sm:flex">
            <Link href="/vehicles">
              View all inventory <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <VehicleCardSkeleton key={i} />
              ))
            : vehicles?.map((v, i) => (
                <motion.div
                  key={v.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.3 }}
                >
                  <VehicleCard vehicle={v} />
                </motion.div>
              ))}
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Button asChild variant="outline">
            <Link href="/vehicles">View all inventory</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
