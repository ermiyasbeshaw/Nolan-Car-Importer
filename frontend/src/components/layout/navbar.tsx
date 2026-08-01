"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Bell, User, ChevronDown, LogOut, Car } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { GlobalSearch } from "@/components/search/global-search";

const navLinks = [
  { href: "/vehicles", label: "Vehicles" },
  { href: "/import-request", label: "Import Request" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuthStore();
  const { logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white font-extrabold text-sm">N</div>
          <span className="hidden sm:inline">Nolan Importer</span>
        </Link>

        {/* Desktop nav */}
        <ul className="hidden md:flex items-center gap-1">
          {navLinks.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  pathname.startsWith(href)
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Search */}
        <div className="hidden lg:block">
          <GlobalSearch />
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm hover:bg-muted transition-colors"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                  {user?.first_name?.[0]}
                </div>
                <span className="hidden sm:inline">{user?.first_name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-52 rounded-xl border bg-card shadow-lg py-1 z-50"
                  >
                    <Link href="/dashboard" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-muted" onClick={() => setProfileOpen(false)}>
                      <User className="h-4 w-4" /> My Dashboard
                    </Link>
                    <Link href="/dashboard/reservations" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-muted" onClick={() => setProfileOpen(false)}>
                      <Car className="h-4 w-4" /> My Reservations
                    </Link>
                    <Link href="/dashboard/notifications" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-muted" onClick={() => setProfileOpen(false)}>
                      <Bell className="h-4 w-4" /> Notifications
                    </Link>
                    {(user?.roles?.some(r => ["system_administrator","general_manager","sales_agent","inventory_manager"].includes(r.name))) && (
                      <Link href="/admin/dashboard" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-muted text-primary font-medium" onClick={() => setProfileOpen(false)}>
                        Admin Panel
                      </Link>
                    )}
                    <div className="my-1 border-t" />
                    <button onClick={() => { logout(); setProfileOpen(false); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-destructive hover:bg-muted">
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm"><Link href="/login">Sign In</Link></Button>
              <Button asChild size="sm"><Link href="/register">Register</Link></Button>
            </div>
          )}

          {/* Mobile toggle */}
          <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t bg-background px-4 pb-4"
          >
            <ul className="pt-2 space-y-1">
              {navLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                    onClick={() => setMobileOpen(false)}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
