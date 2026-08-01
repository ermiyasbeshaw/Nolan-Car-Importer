"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { get } from "@/lib/api-client";
import Image from "next/image";
import Link from "next/link";
import type { PaginatedData, BlogPost, BlogCategory } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { BookOpen, ChevronLeft, ChevronRight } from "lucide-react";

export default function BlogPage() {
  const [page, setPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { data: categories } = useQuery({
    queryKey: ["blog-categories"],
    queryFn: () => get<BlogCategory[]>("/blog/categories"),
  });

  const params = new URLSearchParams({ page: String(page), per_page: "9" });
  if (selectedCategory) params.set("category_id", selectedCategory);

  const { data, isLoading } = useQuery({
    queryKey: ["blog-posts", page, selectedCategory],
    queryFn: () => get<PaginatedData<BlogPost>>(`/blog/posts?${params}`),
  });

  return (
    <main className="min-h-screen px-4 py-12 max-w-7xl mx-auto">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold mb-3">Nolan Importer Blog</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Latest news, import guides, and automotive insights.
        </p>
      </div>

      {/* Category filters */}
      {categories && categories.length > 0 && (
        <div className="flex flex-wrap gap-2 justify-center mb-10">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`rounded-full px-4 py-1.5 text-sm border transition-colors ${!selectedCategory ? "bg-primary text-primary-foreground border-primary" : "border-input hover:bg-muted"}`}
          >
            All
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-full px-4 py-1.5 text-sm border transition-colors ${selectedCategory === cat.id ? "bg-primary text-primary-foreground border-primary" : "border-input hover:bg-muted"}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 9 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}
        </div>
      ) : data?.items.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p>No posts found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.items.map(post => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="group rounded-2xl border bg-card overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative aspect-video overflow-hidden bg-muted">
                {post.featured_image ? (
                  <Image src={post.featured_image} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="flex h-full items-center justify-center"><BookOpen className="h-12 w-12 opacity-20" /></div>
                )}
                {post.is_featured && <span className="absolute top-3 left-3 rounded-full bg-primary px-2.5 py-0.5 text-xs text-white font-semibold">Featured</span>}
              </div>
              <div className="p-5">
                <Badge variant="secondary" className="mb-2">{post.category.name}</Badge>
                <h2 className="font-semibold line-clamp-2 mb-2 group-hover:text-primary transition-colors">{post.title}</h2>
                {post.excerpt && <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{post.excerpt}</p>}
                <p className="text-xs text-muted-foreground">{formatDate(post.published_at ?? post.created_at)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {(data?.total_pages ?? 1) > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <Button variant="outline" size="icon" onClick={() => setPage(p => p - 1)} disabled={page === 1}><ChevronLeft className="h-4 w-4" /></Button>
          <span className="text-sm text-muted-foreground">Page {page} of {data?.total_pages}</span>
          <Button variant="outline" size="icon" onClick={() => setPage(p => p + 1)} disabled={page === data?.total_pages}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      )}
    </main>
  );
}
