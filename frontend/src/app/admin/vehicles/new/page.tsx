"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { get } from "@/lib/api-client";
import { useCreateVehicle } from "@/hooks/use-vehicles";
import { Button } from "@/components/ui/button";
import type { Brand, VehicleModel, Category } from "@/types";
import toast from "react-hot-toast";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

const schema = z.object({
  vin: z.string().length(17, "VIN must be exactly 17 characters"),
  brand_id: z.string().uuid("Select a brand"),
  model_id: z.string().uuid("Select a model"),
  category_id: z.string().uuid().optional(),
  year: z.number().int().min(1990).max(2030),
  mileage: z.number().int().min(0),
  transmission: z.enum(["manual", "automatic", "cvt", "semi_automatic"]),
  fuel_type: z.enum(["gasoline", "diesel", "hybrid", "electric", "plugin_hybrid"]),
  body_type: z.enum(["sedan", "suv", "hatchback", "coupe", "convertible", "wagon", "truck", "van", "minivan"]),
  drive_type: z.enum(["fwd", "rwd", "awd", "4wd"]),
  color: z.string().min(1),
  engine: z.string().min(1),
  horsepower: z.number().int().min(0).optional(),
  seats: z.number().int().min(1).max(20).optional(),
  price: z.number().positive("Price must be positive"),
  negotiable: z.boolean(),
  currency: z.string().length(3),
  condition: z.enum(["excellent", "very_good", "good", "fair"]),
  import_country: z.string().min(1),
  description: z.string().optional(),
  slug: z.string().min(1, "Slug is required"),
  is_featured: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

const fieldClass = "w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary";

export default function NewVehiclePage() {
  const router = useRouter();
  const createVehicle = useCreateVehicle();

  const { data: brands } = useQuery({ queryKey: ["brands"], queryFn: () => get<Brand[]>("/brands") });
  const { data: categories } = useQuery({ queryKey: ["categories"], queryFn: () => get<Category[]>("/brands/categories") });

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { negotiable: false, is_featured: false, currency: "USD", condition: "excellent" },
  });

  const brandId = watch("brand_id");
  const { data: models } = useQuery({
    queryKey: ["models", brandId],
    queryFn: () => get<VehicleModel[]>(`/brands/${brandId}/models`),
    enabled: !!brandId,
  });

  const onSubmit = (data: FormValues) => {
    createVehicle.mutate(data as any, {
      onSuccess: () => router.push("/admin/vehicles"),
    });
  };

  const fields: Array<{ id: keyof FormValues; label: string; type?: string; required?: boolean }> = [
    { id: "vin", label: "VIN Number", required: true },
    { id: "year", label: "Year", type: "number", required: true },
    { id: "mileage", label: "Mileage (km)", type: "number", required: true },
    { id: "color", label: "Color", required: true },
    { id: "engine", label: "Engine", required: true },
    { id: "horsepower", label: "Horsepower", type: "number" },
    { id: "seats", label: "Seats", type: "number" },
    { id: "price", label: "Price", type: "number", required: true },
    { id: "import_country", label: "Import Country", required: true },
    { id: "slug", label: "URL Slug", required: true },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon"><Link href="/admin/vehicles"><ArrowLeft className="h-4 w-4" /></Link></Button>
        <div>
          <h1 className="text-2xl font-bold">Add New Vehicle</h1>
          <p className="text-sm text-muted-foreground">Enter vehicle details to add to inventory</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <div className="rounded-2xl border bg-card p-6">
          <h2 className="font-semibold text-lg mb-5">Basic Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Brand */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">Brand *</label>
              <select className={fieldClass} {...register("brand_id")}>
                <option value="">Select brand</option>
                {brands?.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              {errors.brand_id && <p className="text-xs text-destructive mt-1">{errors.brand_id.message}</p>}
            </div>
            {/* Model */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">Model *</label>
              <select className={fieldClass} {...register("model_id")} disabled={!brandId}>
                <option value="">Select model</option>
                {models?.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              {errors.model_id && <p className="text-xs text-destructive mt-1">{errors.model_id.message}</p>}
            </div>
            {/* Category */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">Category</label>
              <select className={fieldClass} {...register("category_id")}>
                <option value="">No category</option>
                {categories?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            {/* Text/number fields */}
            {fields.map(({ id, label, type = "text", required }) => (
              <div key={id}>
                <label className="text-sm font-medium mb-1.5 block">{label}{required && " *"}</label>
                <input
                  type={type}
                  className={fieldClass}
                  {...register(id, { valueAsNumber: type === "number" })}
                />
                {errors[id] && <p className="text-xs text-destructive mt-1">{String(errors[id]?.message)}</p>}
              </div>
            ))}
          </div>
        </div>

        {/* Specifications */}
        <div className="rounded-2xl border bg-card p-6">
          <h2 className="font-semibold text-lg mb-5">Specifications</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { id: "transmission", label: "Transmission", options: ["manual","automatic","cvt","semi_automatic"] },
              { id: "fuel_type", label: "Fuel Type", options: ["gasoline","diesel","hybrid","electric","plugin_hybrid"] },
              { id: "body_type", label: "Body Type", options: ["sedan","suv","hatchback","coupe","convertible","wagon","truck","van","minivan"] },
              { id: "drive_type", label: "Drive Type", options: ["fwd","rwd","awd","4wd"] },
              { id: "condition", label: "Condition", options: ["excellent","very_good","good","fair"] },
              { id: "currency", label: "Currency", options: ["USD","EUR","GBP"] },
            ].map(({ id, label, options }) => (
              <div key={id}>
                <label className="text-sm font-medium mb-1.5 block">{label}</label>
                <select className={fieldClass} {...register(id as keyof FormValues)}>
                  {options.map(o => (
                    <option key={o} value={o}>{o.replace(/_/g,"  ").replace(/\b\w/g, c => c.toUpperCase())}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          <div className="flex gap-6 mt-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="accent-primary h-4 w-4" {...register("negotiable")} />
              <span className="text-sm">Price is negotiable</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="accent-primary h-4 w-4" {...register("is_featured")} />
              <span className="text-sm">Feature on homepage</span>
            </label>
          </div>
        </div>

        {/* Description */}
        <div className="rounded-2xl border bg-card p-6">
          <h2 className="font-semibold text-lg mb-4">Description</h2>
          <textarea
            rows={5}
            placeholder="Detailed vehicle description..."
            className={`${fieldClass} resize-none`}
            {...register("description")}
          />
        </div>

        <div className="flex gap-3 justify-end">
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" loading={createVehicle.isPending}>
            <Save className="mr-2 h-4 w-4" /> Save Vehicle
          </Button>
        </div>
      </form>
    </div>
  );
}
