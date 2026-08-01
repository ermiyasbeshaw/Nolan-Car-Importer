"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Fuel, Gauge, Settings2, Calendar, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice, formatMileage, formatEnum, cn } from "@/lib/utils";
import type { Vehicle } from "@/types";

interface VehicleCardProps {
  vehicle: Vehicle;
  className?: string;
}

const statusVariant: Record<string, "default" | "success" | "warning" | "destructive" | "secondary"> = {
  available: "success",
  reserved: "warning",
  sold: "destructive",
  delivered: "secondary",
};

export function VehicleCard({ vehicle, className }: VehicleCardProps) {
  const primaryImage = vehicle.images?.find((img) => img.is_primary) ?? vehicle.images?.[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm hover:shadow-lg transition-shadow duration-300",
        className
      )}
    >
      {/* Image */}
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        {primaryImage ? (
          <Image
            src={primaryImage.url}
            alt={primaryImage.alt_text ?? `${vehicle.brand.name} ${vehicle.model.name}`}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-muted">
            <span className="text-muted-foreground text-sm">No image</span>
          </div>
        )}
        {/* Featured badge */}
        {vehicle.is_featured && (
          <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
            Featured
          </span>
        )}
        {/* Status */}
        <div className="absolute right-3 top-3">
          <Badge variant={statusVariant[vehicle.status] ?? "secondary"}>
            {formatEnum(vehicle.status)}
          </Badge>
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        {/* Title */}
        <div>
          <h3 className="font-semibold text-base leading-tight line-clamp-1">
            {vehicle.year} {vehicle.brand.name} {vehicle.model.name}
          </h3>
          <p className="mt-0.5 text-sm text-muted-foreground">{vehicle.color}</p>
        </div>

        {/* Specs */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Gauge className="h-3.5 w-3.5 shrink-0" />
            {formatMileage(vehicle.mileage)}
          </span>
          <span className="flex items-center gap-1.5">
            <Fuel className="h-3.5 w-3.5 shrink-0" />
            {formatEnum(vehicle.fuel_type)}
          </span>
          <span className="flex items-center gap-1.5">
            <Settings2 className="h-3.5 w-3.5 shrink-0" />
            {formatEnum(vehicle.transmission)}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            {vehicle.year}
          </span>
        </div>

        {/* Import country */}
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          Imported from {vehicle.import_country}
        </p>

        {/* Price & CTA */}
        <div className="mt-auto flex items-center justify-between pt-2 border-t">
          <div>
            <p className="text-lg font-bold">
              {formatPrice(vehicle.price, vehicle.currency)}
            </p>
            {vehicle.negotiable && (
              <p className="text-xs text-muted-foreground">Negotiable</p>
            )}
          </div>
          <Button asChild size="sm">
            <Link href={`/vehicles/${vehicle.slug}`}>View Details</Link>
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
