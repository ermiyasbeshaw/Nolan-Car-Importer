"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { put } from "@/lib/api-client";
import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import type { User } from "@/types";
import { getInitials } from "@/lib/utils";

const schema = z.object({
  first_name: z.string().min(1, "Required"),
  last_name: z.string().min(1, "Required"),
  phone: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const qc = useQueryClient();

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      first_name: user?.first_name ?? "",
      last_name: user?.last_name ?? "",
      phone: user?.phone ?? "",
    },
  });

  const mutation = useMutation({
    mutationFn: (data: FormValues) => put<User>("/users/me", data),
    onSuccess: (data) => {
      setUser(data);
      toast.success("Profile updated successfully");
    },
    onError: () => toast.error("Failed to update profile"),
  });

  return (
    <main className="min-h-screen px-4 py-10 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">My Profile</h1>

      <div className="rounded-2xl border bg-card p-8">
        {/* Avatar */}
        <div className="flex items-center gap-4 mb-8 pb-8 border-b">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-2xl">
            {user ? getInitials(user.full_name) : "?"}
          </div>
          <div>
            <p className="font-semibold text-lg">{user?.full_name}</p>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
            <div className="flex flex-wrap gap-1 mt-1">
              {user?.roles.map(r => (
                <span key={r.id} className="rounded-full bg-secondary px-2 py-0.5 text-xs">{r.display_name}</span>
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {[
              { id: "first_name", label: "First Name" },
              { id: "last_name", label: "Last Name" },
            ].map(({ id, label }) => (
              <div key={id}>
                <label className="text-sm font-medium mb-1.5 block">{label}</label>
                <input
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  {...register(id as keyof FormValues)}
                />
                {errors[id as keyof FormValues] && (
                  <p className="text-xs text-destructive mt-1">{errors[id as keyof FormValues]?.message}</p>
                )}
              </div>
            ))}
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Email Address</label>
            <input
              type="email"
              value={user?.email ?? ""}
              disabled
              className="w-full rounded-md border bg-muted px-3 py-2 text-sm text-muted-foreground cursor-not-allowed"
            />
            <p className="text-xs text-muted-foreground mt-1">Email cannot be changed.</p>
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Phone Number</label>
            <input
              type="tel"
              placeholder="+251 911 234 567"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              {...register("phone")}
            />
          </div>

          <Button type="submit" disabled={!isDirty} loading={mutation.isPending} className="w-full">
            Save Changes
          </Button>
        </form>
      </div>
    </main>
  );
}
