"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { post } from "@/lib/api-client";
import { useAuthStore } from "@/store/auth-store";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import { FileText, CheckCircle } from "lucide-react";
import { useState } from "react";
import type { ImportRequest } from "@/types";

const schema = z.object({
  brand: z.string().min(1, "Brand is required"),
  model: z.string().min(1, "Model is required"),
  year: z.number({ invalid_type_error: "Year is required" }).int().min(2000).max(2030),
  budget: z.number({ invalid_type_error: "Budget is required" }).positive("Budget must be positive"),
  currency: z.enum(["USD", "EUR", "GBP"]),
  transmission: z.string().optional(),
  fuel_type: z.string().optional(),
  color_preference: z.string().optional(),
  additional_notes: z.string().optional(),
  preferred_contact: z.enum(["phone", "email", "whatsapp"]).optional(),
});

type FormValues = z.infer<typeof schema>;

export default function ImportRequestPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [submitted, setSubmitted] = useState<ImportRequest | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { currency: "USD" },
  });

  const mutation = useMutation({
    mutationFn: ({ transmission, fuel_type, color_preference, ...rest }: FormValues) =>
      post<ImportRequest>("/import-requests", {
        ...rest,
        specifications: { transmission, fuel_type, color_preference },
      }),
    onSuccess: (data) => {
      setSubmitted(data);
      toast.success("Import request submitted successfully!");
    },
    onError: (err: any) => {
      if (!isAuthenticated) {
        toast.error("Please sign in to submit an import request");
        router.push("/login");
        return;
      }
      toast.error(err?.response?.data?.error?.message ?? "Submission failed");
    },
  });

  if (submitted) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
            <CheckCircle className="h-9 w-9" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Request Submitted!</h1>
          <p className="text-muted-foreground mb-2">Reference: <span className="font-mono font-semibold">{submitted.request_number}</span></p>
          <p className="text-muted-foreground mb-8">Our team will review your request and get back to you within 24 hours.</p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={() => router.push("/vehicles")}>Browse Vehicles</Button>
            <Button onClick={() => router.push("/dashboard/import-requests")}>Track Request</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <FileText className="h-7 w-7 text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Request a Vehicle Import</h1>
          <p className="text-muted-foreground">Can't find what you're looking for? Tell us and we'll source it for you.</p>
        </div>

        <div className="rounded-2xl border bg-card p-8">
          <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="space-y-6">
            {/* Vehicle Info */}
            <div>
              <h2 className="font-semibold text-lg mb-4">Vehicle Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { id: "brand", label: "Brand / Make", placeholder: "e.g. Toyota" },
                  { id: "model", label: "Model", placeholder: "e.g. Land Cruiser" },
                ].map(({ id, label, placeholder }) => (
                  <div key={id}>
                    <label className="text-sm font-medium mb-1.5 block">{label} *</label>
                    <input type="text" placeholder={placeholder}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      {...register(id as any)}
                    />
                    {errors[id as keyof FormValues] && <p className="text-xs text-destructive mt-1">{errors[id as keyof FormValues]?.message}</p>}
                  </div>
                ))}
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Year *</label>
                  <input type="number" placeholder="2024" min="2000" max="2030"
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    {...register("year", { valueAsNumber: true })}
                  />
                  {errors.year && <p className="text-xs text-destructive mt-1">{errors.year.message}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Budget *</label>
                  <div className="flex gap-2">
                    <input type="number" placeholder="50000" min="1"
                      className="flex-1 rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      {...register("budget", { valueAsNumber: true })}
                    />
                    <select className="rounded-md border bg-background px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      {...register("currency")}
                    >
                      <option>USD</option><option>EUR</option><option>GBP</option>
                    </select>
                  </div>
                  {errors.budget && <p className="text-xs text-destructive mt-1">{errors.budget.message}</p>}
                </div>
              </div>
            </div>

            {/* Specifications */}
            <div>
              <h2 className="font-semibold text-lg mb-4">Preferences (Optional)</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Transmission</label>
                  <select className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" {...register("transmission")}>
                    <option value="">Any</option>
                    <option value="automatic">Automatic</option>
                    <option value="manual">Manual</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Fuel Type</label>
                  <select className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" {...register("fuel_type")}>
                    <option value="">Any</option>
                    <option value="gasoline">Gasoline</option>
                    <option value="diesel">Diesel</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="electric">Electric</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Color Preference</label>
                  <input type="text" placeholder="e.g. White, Black" className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" {...register("color_preference")} />
                </div>
              </div>
            </div>

            {/* Contact & Notes */}
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Preferred Contact</label>
                <select className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" {...register("preferred_contact")}>
                  <option value="">No preference</option>
                  <option value="phone">Phone</option>
                  <option value="email">Email</option>
                  <option value="whatsapp">WhatsApp</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Additional Notes</label>
                <textarea rows={4} placeholder="Any specific requirements, features, or questions..."
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  {...register("additional_notes")}
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-11 text-base" loading={mutation.isPending}>
              Submit Import Request
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}
