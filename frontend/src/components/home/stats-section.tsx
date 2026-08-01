"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";

const stats = [
  { value: "500+", label: "Vehicles Imported" },
  { value: "350+", label: "Happy Customers" },
  { value: "10+", label: "Source Countries" },
  { value: "5+", label: "Years of Trust" },
];

export function StatsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  return (
    <section ref={ref} className="py-16 px-4 bg-primary text-primary-foreground">
      <div className="max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
        {stats.map(({ value, label }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: i * 0.1, duration: 0.4 }}
          >
            <p className="text-4xl font-extrabold">{value}</p>
            <p className="mt-1 text-primary-foreground/80 text-sm">{label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
