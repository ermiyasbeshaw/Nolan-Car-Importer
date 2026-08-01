import type { Metadata } from "next";
import { Shield, Globe2, Users, Award } from "lucide-react";

export const metadata: Metadata = { title: "About Us" };

const stats = [
  { label: "Vehicles Imported", value: "500+" },
  { label: "Happy Customers", value: "350+" },
  { label: "Years in Business", value: "5+" },
  { label: "Source Countries", value: "10+" },
];

const values = [
  { icon: Shield, title: "Transparency", description: "Every vehicle comes with full documentation, verified history, and honest pricing." },
  { icon: Globe2, title: "Global Sourcing", description: "We source from premium auction houses in the USA, Japan, UAE, and Europe." },
  { icon: Users, title: "Customer First", description: "Our team is dedicated to making your vehicle purchase smooth and stress-free." },
  { icon: Award, title: "Quality Assured", description: "Every imported vehicle passes our rigorous inspection process." },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-900 to-slate-800 text-white py-24 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-5xl font-extrabold mb-4">About Nolan Importer</h1>
          <p className="text-xl text-slate-300">
            Ethiopia's most trusted vehicle import platform, bringing world-class cars to your doorstep since 2019.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4 border-b">
        <div className="max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {stats.map(({ label, value }) => (
            <div key={label}>
              <p className="text-4xl font-extrabold text-primary">{value}</p>
              <p className="text-muted-foreground mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Story */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold mb-6">Our Story</h2>
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            <p>
              Nolan Car Importer was founded with a simple mission: to make importing premium vehicles into Ethiopia transparent, easy, and trustworthy. We saw a market full of opacity and decided to change it.
            </p>
            <p>
              Starting with a small team and big ambitions, we've grown into Ethiopia's leading vehicle import platform — combining deep automotive expertise with a modern digital experience that puts our customers first.
            </p>
            <p>
              Today, we import hundreds of vehicles annually from trusted auction houses and dealers across the USA, Japan, UAE, and Europe, delivering them to customers across Ethiopia.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Our Values</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map(({ icon: Icon, title, description }) => (
              <div key={title} className="rounded-2xl border bg-card p-6 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
