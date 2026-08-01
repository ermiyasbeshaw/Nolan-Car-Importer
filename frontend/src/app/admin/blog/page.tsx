"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { get, del } from "@/lib/api-client";
import type { PaginatedData, BlogPost } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Pencil, Trash2, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { formatDate, formatEnum, buildQueryString } from "@/lib/utils";
import toast from "react-hot-toast";

const statusVariant: Record<string, "default" | "success" | "warning" | "destructive" | "secondary"> = {
  published: "success", draft: "secondary", scheduled: "warning", archived: "destructive",
};

export default function AdminBlogPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-blog", page, statusFilter],
    queryFn: () =>
      get<PaginatedData<BlogPost>>(
        `/blog/posts/admin${buildQueryString({ page, per_page: 20, ...(statusFilter ? { status: statusFilter } : {}) })}`
      ),
  });

  const deletePost = useMutation({
    mutationFn: (id: string) => del(`/blog/posts/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-blog"] }); toast.success("Post deleted"); },
    onError: () => toast.error("Failed to delete post"),
  });

  const statuses = ["", "draft", "published", "scheduled", "archived"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Blog Posts</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{data?.total ?? 0} posts</p>
        </div>
        <Button asChild>
          <Link href="/admin/blog/new"><Plus className="mr-2 h-4 w-4" />New Post</Link>
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {statuses.map(s => (
          <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
            className={`rounded-full px-3 py-1 text-xs border transition-colors ${statusFilter === s ? "bg-primary text-primary-foreground border-primary" : "border-input hover:bg-muted"}`}
          >
            {s ? formatEnum(s) : "All"}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Title</th>
              <th className="px-4 py-3 text-left font-medium hidden md:table-cell">Category</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium hidden lg:table-cell">Views</th>
              <th className="px-4 py-3 text-left font-medium hidden xl:table-cell">Date</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-4 py-3"><Skeleton className="h-5 w-full" /></td></tr>
                ))
              : data?.items.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium line-clamp-1 max-w-xs">{p.title}</p>
                        <p className="text-xs text-muted-foreground">/blog/{p.slug}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{p.category.name}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant[p.status] ?? "secondary"}>{formatEnum(p.status)}</Badge>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">{p.views_count}</td>
                    <td className="px-4 py-3 hidden xl:table-cell text-muted-foreground">{formatDate(p.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {p.status === "published" && (
                          <Button asChild variant="ghost" size="icon" className="h-8 w-8">
                            <Link href={`/blog/${p.slug}`} target="_blank"><Eye className="h-4 w-4" /></Link>
                          </Button>
                        )}
                        <Button asChild variant="ghost" size="icon" className="h-8 w-8">
                          <Link href={`/admin/blog/${p.id}/edit`}><Pencil className="h-4 w-4" /></Link>
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10"
                          onClick={() => deletePost.mutate(p.id)} disabled={deletePost.isPending}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
            }
          </tbody>
        </table>
      </div>

      {(data?.total_pages ?? 1) > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="icon" onClick={() => setPage(p => p - 1)} disabled={page === 1}><ChevronLeft className="h-4 w-4" /></Button>
          <span className="text-sm text-muted-foreground">Page {page} of {data?.total_pages}</span>
          <Button variant="outline" size="icon" onClick={() => setPage(p => p + 1)} disabled={page === data?.total_pages}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      )}
    </div>
  );
}
