"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";

const schema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(9, "Valid phone number required"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain uppercase letter")
    .regex(/[0-9]/, "Must contain a number"),
});

type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const { register: registerUser, isRegisterPending } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const fields: Array<{
    id: keyof FormValues;
    label: string;
    type?: string;
    placeholder: string;
    autoComplete?: string;
  }> = [
    { id: "first_name", label: "First Name", placeholder: "John" },
    { id: "last_name", label: "Last Name", placeholder: "Doe" },
    { id: "email", label: "Email", type: "email", placeholder: "you@example.com", autoComplete: "email" },
    { id: "phone", label: "Phone Number", placeholder: "+251911234567", type: "tel" },
    { id: "password", label: "Password", type: "password", placeholder: "••••••••", autoComplete: "new-password" },
  ];

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border bg-card p-8 shadow-lg">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white font-bold text-xl">N</div>
            <h1 className="text-2xl font-bold">Create an account</h1>
            <p className="mt-1 text-sm text-muted-foreground">Join Nolan Car Importer today</p>
          </div>

          <form onSubmit={handleSubmit((data) => registerUser(data))} className="space-y-4">
            {fields.map(({ id, label, type = "text", placeholder, autoComplete }) => (
              <div key={id} className="space-y-1.5">
                <label className="text-sm font-medium" htmlFor={id}>{label}</label>
                <input
                  id={id}
                  type={type}
                  placeholder={placeholder}
                  autoComplete={autoComplete}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  {...register(id)}
                />
                {errors[id] && <p className="text-xs text-destructive">{errors[id]?.message}</p>}
              </div>
            ))}

            <Button type="submit" className="w-full" loading={isRegisterPending}>
              <UserPlus className="mr-2 h-4 w-4" />
              Create Account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-primary hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
