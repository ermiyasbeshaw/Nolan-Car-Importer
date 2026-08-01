/**
 * Vehicle comparison and favourites store
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Vehicle } from "@/types";

const MAX_COMPARE = 3;
const MAX_FAVOURITES = 50;

interface VehicleState {
  compareList: Vehicle[];
  favourites: string[];

  addToCompare: (vehicle: Vehicle) => void;
  removeFromCompare: (id: string) => void;
  clearCompare: () => void;
  isInCompare: (id: string) => boolean;

  addFavourite: (id: string) => void;
  removeFavourite: (id: string) => void;
  toggleFavourite: (id: string) => void;
  isFavourite: (id: string) => boolean;
}

export const useVehicleStore = create<VehicleState>()(
  persist(
    (set, get) => ({
      compareList: [],
      favourites: [],

      addToCompare: (vehicle) => {
        const { compareList } = get();
        if (compareList.length >= MAX_COMPARE) return;
        if (compareList.some((v) => v.id === vehicle.id)) return;
        set({ compareList: [...compareList, vehicle] });
      },

      removeFromCompare: (id) =>
        set((state) => ({
          compareList: state.compareList.filter((v) => v.id !== id),
        })),

      clearCompare: () => set({ compareList: [] }),

      isInCompare: (id) => get().compareList.some((v) => v.id === id),

      addFavourite: (id) => {
        const { favourites } = get();
        if (favourites.length >= MAX_FAVOURITES) return;
        if (favourites.includes(id)) return;
        set({ favourites: [...favourites, id] });
      },

      removeFavourite: (id) =>
        set((state) => ({
          favourites: state.favourites.filter((f) => f !== id),
        })),

      toggleFavourite: (id) => {
        const { favourites, addFavourite, removeFavourite } = get();
        favourites.includes(id) ? removeFavourite(id) : addFavourite(id);
      },

      isFavourite: (id) => get().favourites.includes(id),
    }),
    {
      name: "nolan-vehicles",
      partialize: (state) => ({
        favourites: state.favourites,
      }),
    }
  )
);
