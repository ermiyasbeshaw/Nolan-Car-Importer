"use client";

import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  Fuel, Gauge, Settings2, Calendar, MapPin, Palette,
  Zap, Car, ChevronLeft, ChevronRight, Share2, Heart,
} from "lucide-react";
import { useVehicleBySlug } from "@/hooks/use-vehicles";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, formatMileage, formatEnum, formatDate } from "@/lib/utils";
import { ReservationDialog } from "@/components/vehicles/reservation-dialog";

export default function VehicleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: vehicle, isLoading, isError } = useVehicleBySlug(slug);
  const [currentImage, setCurrentImage] = useState(0);
  const [reserveOpen, setReserveOpen] = useState(false);

  if (isLoading) return <VehicleDetailSkeleton />;

  if (isError || !vehicle) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-muted-foreground">
        <Car className="h-16 w-16 opacity-30" />
        <p className="text-lg">Vehicle not found.</p>
        <Button variant="outline" onClick={() => window.history.back()}>Go Back</Button>
      </div>
    );
  }

  const images = vehicle.images ?? [];
  const specs = [
    { icon: Calendar, label: "Year", value: String(vehicle.year) },
    { icon: Gauge, label: "Mileage", value: formatMileage(vehicle.mileage) },
    { icon: Fuel, label: "Fuel", value: formatEnum(vehicle.fuel_type) },
    { icon: Settings2, label: "Transmission", value: formatEnum(vehicle.transmission) },
    { icon: Car, label: "Body", value: formatEnum(vehicle.body_type) },
    { icon: Palette, label: "Color", value: vehicle.color },
    { icon: Zap, label: "Engine", value: vehicle.engine },
    { icon: Zap, label: "Drive", value: vehicle.drive_type.toUpperCase() },
  ];
  if (vehicle.horsepower) specs.push({ icon: Zap, label: "Power", value: `${vehicle.horsepower} hp` });
  if (vehicle.seats) specs.push({ icon: Car, label: "Seats", value: String(vehicle.seats) });

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm text-muted-foreground flex items-center gap-2">
          <a href="/vehicles" className="hover:text-foreground">Vehicles</a>
          <span>/</span>
          <span>{vehicle.brand.name} {vehicle.model.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_380px]">
          {/* Gallery */}
          <div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-muted">
              {images.length > 0 ? (
                <>
                  <Image
                    src={images[currentImage]?.url ?? ""}
                    alt={`${vehicle.brand.name} ${vehicle.model.name}`}
                    fill
                    className="object-cover"
                    priority
                  />
                  {images.length > 1 && (
                    <>
                      <button
                        onClick={() => setCurrentImage(i => Math.max(0, i - 1))}
                        disabled={currentImage === 0}
                        className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 disabled:opacity-30 transition"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => setCurrentImage(i => Math.min(images.length - 1, i + 1))}
                        disabled={currentImage === images.length - 1}
                        className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 disabled:opacity-30 transition"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {images.map((_, i) => (
                          <button key={i} onClick={() => setCurrentImage(i)}
                            className={`h-2 rounded-full transition-all ${i === currentImage ? "w-6 bg-white" : "w-2 bg-white/50"}`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  <Car className="h-20 w-20 opacity-20" />
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setCurrentImage(i)}
                    className={`relative h-16 w-24 flex-shrink-0 overflow-hidden rounded-lg border-2 transition ${i === currentImage ? "border-primary" : "border-transparent"}`}
                  >
                    <Image src={img.thumbnail_url ?? img.url} alt="" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Specs */}
            <div className="mt-8">
              <h2 className="text-xl font-semibold mb-4">Specifications</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {specs.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="rounded-xl border bg-card p-4">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <Icon className="h-4 w-4" />
                      <span className="text-xs uppercase tracking-wide">{label}</span>
                    </div>
                    <p className="font-semibold text-sm">{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            {vehicle.description && (
              <div className="mt-8">
                <h2 className="text-xl font-semibold mb-3">Description</h2>
                <p className="text-muted-foreground leading-relaxed">{vehicle.description}</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="rounded-2xl border bg-card p-6 sticky top-20">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h1 className="text-2xl font-bold">
                    {vehicle.year} {vehicle.brand.name} {vehicle.model.name}
                  </h1>
                  <p className="text-muted-foreground mt-1">{vehicle.color} · {formatEnum(vehicle.condition)} Condition</p>
                </div>
                <Badge variant={vehicle.status === "available" ? "success" : vehicle.status === "sold" ? "destructive" : "secondary"}>
                  {formatEnum(vehicle.status)}
                </Badge>
              </div>

              <div className="my-4 border-t" />

              <div className="mb-4">
                <p className="text-3xl font-bold text-primary">{formatPrice(vehicle.price, vehicle.currency)}</p>
                {vehicle.negotiable && <p className="text-sm text-muted-foreground">Price is negotiable</p>}
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
                <MapPin className="h-4 w-4 shrink-0" />
                Imported from {vehicle.import_country}
                {vehicle.arrival_date && <span>· Arrived {formatDate(vehicle.arrival_date)}</span>}
              </div>

              {vehicle.status === "available" ? (
                <Button className="w-full text-base h-11" onClick={() => setReserveOpen(true)}>
                  Reserve This Vehicle
                </Button>
              ) : (
                <Button className="w-full" disabled>
                  {vehicle.status === "sold" ? "Sold" : "Not Available"}
                </Button>
              )}
              <Button variant="outline" className="w-full mt-2">
                <Share2 className="mr-2 h-4 w-4" /> Share
              </Button>
            </div>
          </div>
        </div>
      </div>

      <ReservationDialog
        open={reserveOpen}
        onClose={() => setReserveOpen(false)}
        vehicleId={vehicle.id}
        vehicleName={`${vehicle.year} ${vehicle.brand.name} ${vehicle.model.name}`}
      />
    </main>
  );
}

function VehicleDetailSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Skeleton className="h-4 w-48 mb-6" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
          <div className="grid grid-cols-3 gap-4 mt-8">
            {Array.from({ length: 9 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
          </div>
        </div>
        <div><Skeleton className="h-96 rounded-2xl" /></div>
      </div>
    </div>
  );
}
