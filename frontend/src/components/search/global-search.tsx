"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { get } from "@/lib/api-client";
import { Search, X, Car, FileText } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
import type { PaginatedData, Vehicle, BlogPost } from "@/types";
import { formatPrice, cn } from "@/lib/utils";
import Image from "next/image";

interface SearchResults {
  vehicles: Vehicle[];
  posts: BlogPost[];
}

export function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 350);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ["global-search", debouncedQuery],
    queryFn: async (): Promise<SearchResults> => {
      const [vehiclesResult, postsResult] = await Promise.allSettled([
        get<PaginatedData<Vehicle>>(`/vehicles?search=${encodeURIComponent(debouncedQuery)}&per_page=4&status=available`),
        get<PaginatedData<BlogPost>>(`/blog/posts?search=${encodeURIComponent(debouncedQuery)}&per_page=3`),
      ]);
      return {
        vehicles: vehiclesResult.status === "fulfilled" ? vehiclesResult.value.items : [],
        posts: postsResult.status === "fulfilled" ? postsResult.value.items : [],
      };
    },
    enabled: debouncedQuery.length >= 2,
    staleTime: 30_000,
  });

  const hasResults = (data?.vehicles.length ?? 0) + (data?.posts.length ?? 0) > 0;

  // Close on outside click
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  // Keyboard shortcut Ctrl/Cmd+K
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen(true);
        inputRef.current?.focus();
      }
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  }, []);

  return (
    <div ref={containerRef} className="relative w-full max-w-sm">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          placeholder="Search vehicles, blog... (⌘K)"
          className="w-full rounded-lg border bg-background pl-9 pr-9 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
          onChange={(e) => { setQuery(e.target.value); setIsOpen(true); }}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
        />
        {query && (
          <button
            onClick={() => { setQuery(""); setIsOpen(false); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && debouncedQuery.length >= 2 && (
        <div className="absolute top-full mt-2 w-full min-w-[340px] rounded-xl border bg-card shadow-xl z-50 overflow-hidden">
          {isLoading ? (
            <div className="p-4 text-sm text-center text-muted-foreground">Searching...</div>
          ) : !hasResults ? (
            <div className="p-6 text-center text-muted-foreground">
              <Search className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No results for "{debouncedQuery}"</p>
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto">
              {/* Vehicles */}
              {(data?.vehicles.length ?? 0) > 0 && (
                <div>
                  <div className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide border-b bg-muted/30">
                    <Car className="h-3.5 w-3.5" /> Vehicles
                  </div>
                  {data?.vehicles.map((v) => {
                    const img = v.images?.[0];
                    return (
                      <button
                        key={v.id}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted transition-colors text-left"
                        onClick={() => { router.push(`/vehicles/${v.slug}`); setIsOpen(false); setQuery(""); }}
                      >
                        <div className="relative h-12 w-16 flex-shrink-0 overflow-hidden rounded-md bg-muted">
                          {img && <Image src={img.thumbnail_url ?? img.url} alt={v.model.name} fill className="object-cover" />}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{v.year} {v.brand.name} {v.model.name}</p>
                          <p className="text-xs text-muted-foreground">{formatPrice(v.price, v.currency)}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Blog */}
              {(data?.posts.length ?? 0) > 0 && (
                <div>
                  <div className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide border-b bg-muted/30">
                    <FileText className="h-3.5 w-3.5" /> Blog Posts
                  </div>
                  {data?.posts.map((p) => (
                    <button
                      key={p.id}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted transition-colors text-left"
                      onClick={() => { router.push(`/blog/${p.slug}`); setIsOpen(false); setQuery(""); }}
                    >
                      <FileText className="h-8 w-8 text-muted-foreground flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{p.title}</p>
                        <p className="text-xs text-muted-foreground">{p.category.name}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <div className="border-t px-4 py-2">
                <button
                  className="text-xs text-primary hover:underline"
                  onClick={() => { router.push(`/vehicles?search=${encodeURIComponent(debouncedQuery)}`); setIsOpen(false); }}
                >
                  Search all vehicles for "{debouncedQuery}" →
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
