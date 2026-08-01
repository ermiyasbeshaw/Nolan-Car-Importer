/**
 * Vehicle data hooks using TanStack Query
 */
"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { get, post, put, del } from "@/lib/api-client";
import type { Vehicle, PaginatedData } from "@/types";
import { buildQueryString } from "@/lib/utils";

interface VehicleFilters {
  page?: number;
  per_page?: number;
  brand_id?: string;
  model_id?: string;
  year_min?: number;
  year_max?: number;
  price_min?: number;
  price_max?: number;
  transmission?: string;
  fuel_type?: string;
  body_type?: string;
  condition?: string;
  status?: string;
  is_featured?: boolean;
  search?: string;
  sort?: string;
}

export const vehicleKeys = {
  all: ["vehicles"] as const,
  list: (filters: VehicleFilters) => [...vehicleKeys.all, "list", filters] as const,
  detail: (id: string) => [...vehicleKeys.all, "detail", id] as const,
  featured: (limit?: number) => [...vehicleKeys.all, "featured", limit] as const,
};

export function useVehicles(filters: VehicleFilters = {}) {
  return useQuery({
    queryKey: vehicleKeys.list(filters),
    queryFn: () =>
      get<PaginatedData<Vehicle>>(`/vehicles${buildQueryString(filters as Record<string, unknown>)}`),
    staleTime: 60_000,
  });
}

export function useVehicle(id: string) {
  return useQuery({
    queryKey: vehicleKeys.detail(id),
    queryFn: () => get<Vehicle>(`/vehicles/${id}`),
    enabled: !!id,
    staleTime: 60_000,
  });
}

export function useVehicleBySlug(slug: string) {
  return useQuery({
    queryKey: [...vehicleKeys.all, "slug", slug],
    queryFn: () => get<Vehicle>(`/vehicles/slug/${slug}`),
    enabled: !!slug,
    staleTime: 60_000,
  });
}

export function useFeaturedVehicles(limit = 8) {
  return useQuery({
    queryKey: vehicleKeys.featured(limit),
    queryFn: () => get<Vehicle[]>(`/vehicles/featured?limit=${limit}`),
    staleTime: 120_000,
  });
}

export function useCreateVehicle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Vehicle>) => post<Vehicle>("/vehicles", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vehicleKeys.all });
      toast.success("Vehicle created successfully");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error?.message ?? "Failed to create vehicle");
    },
  });
}

export function useUpdateVehicle(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Vehicle>) => put<Vehicle>(`/vehicles/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vehicleKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: vehicleKeys.all });
      toast.success("Vehicle updated successfully");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error?.message ?? "Failed to update vehicle");
    },
  });
}

export function useDeleteVehicle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => del(`/vehicles/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vehicleKeys.all });
      toast.success("Vehicle deleted");
    },
    onError: () => toast.error("Failed to delete vehicle"),
  });
}
