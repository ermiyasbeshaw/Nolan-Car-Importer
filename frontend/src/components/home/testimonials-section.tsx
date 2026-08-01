"use client";

import { Star } from "lucide-react";
import { motion } from "framer-motion";

const testimonials = [
  {
    name: "Abebe Kebede",
    title: "Business Owner",
    content: "The import process was completely transparent. I knew exactly where my car was at every stage. Highly recommend Nolan Importer.",
    rating: 5,
    initials: "AK",
  },
  {
    name: "Sara Haile",
    title: "Medical Professional",
    content: "I requested a specific hybrid SUV and they delivered exactly what I wanted within the estimated timeline. Excellent service.",
    rating: 5,
    initials: "SH",
  },
  {
    name: "Yonas Tesfaye",
    title: "Engineer",
    content: "The online platform made everything easy — I could track my car from auction to delivery. The team was always responsive.",
    rating: 5,
    initials: "YT",
  },
];

export function TestimonialsSection() {
  return (
    <section className="py-20 px-4 bg-background">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-2">
            Customer Reviews
          </p>
          <h2 className="text-3xl font-bold">What Our Customers Say</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map(({ name, title, content, rating, initials }, i) => (
            <motion.div
              key={name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              className="rounded-2xl border bg-card p-6"
            >
              <div className="flex gap-1 mb-4">
                {Array.from({ length: rating }).map((_, j) => (
                  <Star key={j} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                "{content}"
              </p>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">
                  {initials}
                </div>
                <div>
                  <p className="font-semibold text-sm">{name}</p>
                  <p className="text-xs text-muted-foreground">{title}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
