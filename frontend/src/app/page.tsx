import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Car, Shield, Truck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FeaturedVehicles } from "@/components/home/featured-vehicles";
import { StatsSection } from "@/components/home/stats-section";
import { TestimonialsSection } from "@/components/home/testimonials-section";

export const metadata: Metadata = {
  title: "Premium Imported Vehicles in Ethiopia",
  description:
    "Browse verified imported vehicles with full transparency on pricing, condition, and import status.",
};

const features = [
  {
    icon: Car,
    title: "Premium Selection",
    description: "Curated inventory imported from the USA, Japan, UAE and Europe.",
  },
  {
    icon: Shield,
    title: "Verified & Transparent",
    description: "Full documentation, verified history, and honest pricing on every vehicle.",
  },
  {
    icon: Truck,
    title: "End-to-End Service",
    description: "We handle everything — from auction bidding to delivery at your door.",
  },
  {
    icon: Star,
    title: "Satisfaction Guaranteed",
    description: "Over 350 happy customers across Ethiopia trust Nolan Importer.",
  },
];

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col">
      {/* Hero */}
      <section className="relative flex min-h-[90vh] items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-4 text-white">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "40px 40px" }}
        />
        <div className="relative z-10 max-w-5xl text-center">
          <span className="inline-block rounded-full border border-primary/50 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
            Ethiopia's Premier Car Importer
          </span>
          <h1 className="text-5xl font-extrabold tracking-tight md:text-7xl mb-6 text-white leading-tight">
            Drive Your <span className="text-primary">Dream Car</span>
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            Premium imported vehicles with complete transparency on pricing, specs, and import
            status — from auction to your driveway.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="text-base px-10 h-12">
              <Link href="/vehicles">
                Browse Inventory <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="text-base px-10 h-12 border-white/30 text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/import-request">Request Import</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4 bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-2">
              Why choose us
            </p>
            <h2 className="text-3xl font-bold">Built on Transparency and Trust</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto mt-3">
              We combine deep automotive expertise with a modern digital experience.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex flex-col items-center text-center p-6 rounded-2xl border bg-card hover:shadow-md transition-shadow">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                  <Icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <StatsSection />

      {/* Featured vehicles */}
      <FeaturedVehicles />

      {/* Testimonials */}
      <TestimonialsSection />

      {/* Final CTA */}
      <section className="bg-primary py-24 px-4 text-white text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl font-bold mb-4">Don't See Your Dream Car?</h2>
          <p className="text-xl text-primary-foreground/80 mb-10 max-w-xl mx-auto">
            Submit a custom import request and our team will source the exact vehicle you want.
          </p>
          <Button asChild size="lg" variant="secondary" className="text-base px-12 h-12">
            <Link href="/import-request">Submit Import Request</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
