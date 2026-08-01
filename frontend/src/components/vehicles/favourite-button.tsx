"use client";

import { Heart } from "lucide-react";
import { useVehicleStore } from "@/store/vehicle-store";
import { cn } from "@/lib/utils";

interface Props {
  vehicleId: string;
  className?: string;
  size?: "sm" | "md";
}

export function FavouriteButton({ vehicleId, className, size = "md" }: Props) {
  const { isFavourite, toggleFavourite } = useVehicleStore();
  const liked = isFavourite(vehicleId);

  return (
    <button
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavourite(vehicleId); }}
      aria-label={liked ? "Remove from favourites" : "Save to favourites"}
      className={cn(
        "flex items-center justify-center rounded-full border transition-all",
        liked
          ? "bg-red-50 border-red-200 text-red-500 hover:bg-red-100 dark:bg-red-900/20"
          : "bg-background border-input text-muted-foreground hover:text-red-500 hover:border-red-200",
        size === "sm" ? "h-8 w-8" : "h-10 w-10",
        className
      )}
    >
      <Heart className={cn(size === "sm" ? "h-4 w-4" : "h-5 w-5", liked && "fill-current")} />
    </button>
  );
}
