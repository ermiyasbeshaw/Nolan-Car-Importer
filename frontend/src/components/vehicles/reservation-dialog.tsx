"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { post } from "@/lib/api-client";
import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import type { Reservation } from "@/types";

const schema = z.object({
  customer_note: z.string().optional(),
  preferred_contact: z.enum(["phone", "email", "whatsapp"]).optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onClose: () => void;
  vehicleId: string;
  vehicleName: string;
}

export function ReservationDialog({ open, onClose, vehicleId, vehicleName }: Props) {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { register, handleSubmit, reset } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: (data: FormValues) =>
      post<Reservation>("/reservations", { vehicle_id: vehicleId, ...data }),
    onSuccess: () => {
      toast.success("Reservation submitted! Our team will contact you shortly.");
      queryClient.invalidateQueries({ queryKey: ["my-reservations"] });
      reset();
      onClose();
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error?.message ?? "Failed to submit reservation");
    },
  });

  if (!open) return null;

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
        <div className="w-full max-w-md rounded-2xl bg-card p-8 text-center shadow-xl" onClick={e => e.stopPropagation()}>
          <h2 className="text-xl font-semibold mb-2">Sign In Required</h2>
          <p className="text-muted-foreground mb-6">Please sign in to reserve this vehicle.</p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={() => router.push("/login")}>Sign In</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-card p-8 shadow-xl" onClick={e => e.stopPropagation()}>
        <h2 className="text-xl font-semibold mb-1">Reserve Vehicle</h2>
        <p className="text-sm text-muted-foreground mb-6">{vehicleName}</p>

        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Preferred Contact Method</label>
            <select
              className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              {...register("preferred_contact")}
            >
              <option value="">No preference</option>
              <option value="phone">Phone Call</option>
              <option value="email">Email</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Additional Notes (optional)</label>
            <textarea
              rows={3}
              placeholder="Any special requirements or questions..."
              className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              {...register("customer_note")}
            />
          </div>

          <p className="text-xs text-muted-foreground bg-muted rounded-lg p-3">
            Your reservation holds the vehicle for 48 hours. Our team will contact you to confirm the details.
          </p>

          <div className="flex gap-3">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1" loading={mutation.isPending}>Submit Reservation</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
