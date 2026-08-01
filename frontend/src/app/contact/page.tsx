"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Mail, Phone, MapPin, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  phone: z.string().optional(),
  subject: z.string().min(1, "Subject is required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

type FormValues = z.infer<typeof schema>;

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormValues) => {
    await new Promise(r => setTimeout(r, 800));
    setSubmitted(true);
    reset();
  };

  const contacts = [
    { icon: MapPin, label: "Address", value: "Bole Road, Addis Ababa, Ethiopia" },
    { icon: Phone, label: "Phone", value: "+251 911 234 567" },
    { icon: Mail, label: "Email", value: "info@nolanimporter.com" },
  ];

  return (
    <main className="min-h-screen px-4 py-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold mb-3">Get in Touch</h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Have questions about a vehicle or want to start an import? We're here to help.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact info */}
          <div className="space-y-4">
            {contacts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-4 rounded-2xl border bg-card p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{label}</p>
                  <p className="text-sm text-muted-foreground">{value}</p>
                </div>
              </div>
            ))}
            <div className="rounded-2xl border bg-card p-5">
              <p className="font-medium mb-1">Business Hours</p>
              <p className="text-sm text-muted-foreground">Mon – Sat: 8:00 AM – 6:00 PM</p>
              <p className="text-sm text-muted-foreground">Sunday: 10:00 AM – 3:00 PM</p>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-2 rounded-2xl border bg-card p-8">
            {submitted ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-12">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600 mb-4">
                  <CheckCircle className="h-9 w-9" />
                </div>
                <h2 className="text-xl font-bold mb-2">Message Sent!</h2>
                <p className="text-muted-foreground mb-6">We'll get back to you within 24 hours.</p>
                <Button variant="outline" onClick={() => setSubmitted(false)}>Send Another</Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { id: "name", label: "Full Name", placeholder: "John Doe" },
                    { id: "email", label: "Email", placeholder: "you@example.com", type: "email" },
                    { id: "phone", label: "Phone (optional)", placeholder: "+251 911 234 567", type: "tel" },
                    { id: "subject", label: "Subject", placeholder: "Vehicle inquiry" },
                  ].map(({ id, label, placeholder, type = "text" }) => (
                    <div key={id}>
                      <label className="text-sm font-medium mb-1.5 block">{label}</label>
                      <input
                        type={type}
                        placeholder={placeholder}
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
                  <label className="text-sm font-medium mb-1.5 block">Message</label>
                  <textarea
                    rows={5}
                    placeholder="Tell us how we can help you..."
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    {...register("message")}
                  />
                  {errors.message && <p className="text-xs text-destructive mt-1">{errors.message.message}</p>}
                </div>

                <Button type="submit" className="w-full h-11">
                  Send Message
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
