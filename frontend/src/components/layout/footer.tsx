import Link from "next/link";
import { Car, Mail, Phone, MapPin } from "lucide-react";

const footerLinks = {
  Company: [
    { label: "About Us", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Blog", href: "/blog" },
    { label: "Careers", href: "/careers" },
  ],
  Services: [
    { label: "Browse Vehicles", href: "/vehicles" },
    { label: "Import Request", href: "/import-request" },
    { label: "Test Drive", href: "/test-drive" },
    { label: "Financing", href: "/financing" },
  ],
  Support: [
    { label: "FAQ", href: "/faq" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Customer Support", href: "/support" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t bg-card mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white font-extrabold text-sm">N</div>
              Nolan Importer
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs mb-6">
              Ethiopia's premier vehicle import platform. We bring the world's best cars to your doorstep.
            </p>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0" /> Bole, Addis Ababa, Ethiopia</div>
              <div className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0" /> +251 911 234 567</div>
              <div className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0" /> info@nolanimporter.com</div>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="font-semibold text-sm mb-4">{category}</h3>
              <ul className="space-y-2">
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <Link href={href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 border-t pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Nolan Car Importer. All rights reserved.</p>
          <p>Built with ❤ in Ethiopia</p>
        </div>
      </div>
    </footer>
  );
}
