"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { get, post, put, del } from "@/lib/api-client";
import toast from "react-hot-toast";
import type { PaginatedData, BlogPost, BlogCategory } from "@/types";
import { buildQueryString } from "@/lib/utils";

export const blogKeys = {
  all: ["blog"] as const,
  categories: () => [...blogKeys.all, "categories"] as const,
  posts: (filters?: object) => [...blogKeys.all, "posts", filters] as const,
  post: (slug: string) => [...blogKeys.all, "post", slug] as const,
};

export function useBlogCategories() {
  return useQuery({
    queryKey: blogKeys.categories(),
    queryFn: () => get<BlogCategory[]>("/blog/categories"),
    staleTime: Infinity,
  });
}

export function useBlogPosts(page = 1, categoryId?: string, search?: string) {
  return useQuery({
    queryKey: blogKeys.posts({ page, categoryId, search }),
    queryFn: () =>
      get<PaginatedData<BlogPost>>(
        `/blog/posts${buildQueryString({ page, per_page: 9, category_id: categoryId, search })}`
      ),
    staleTime: 60_000,
  });
}

export function useBlogPost(slug: string) {
  return useQuery({
    queryKey: blogKeys.post(slug),
    queryFn: () => get<BlogPost>(`/blog/posts/${slug}`),
    enabled: !!slug,
    staleTime: 60_000,
  });
}

export function useCreateBlogPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<BlogPost>) => post<BlogPost>("/blog/posts", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: blogKeys.all });
      toast.success("Post created");
    },
    onError: (e: any) => toast.error(e?.response?.data?.error?.message ?? "Failed to create post"),
  });
}

export function useUpdateBlogPost(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<BlogPost>) => put<BlogPost>(`/blog/posts/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: blogKeys.all });
      toast.success("Post updated");
    },
    onError: (e: any) => toast.error(e?.response?.data?.error?.message ?? "Failed to update post"),
  });
}

export function useDeleteBlogPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => del(`/blog/posts/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: blogKeys.all });
      toast.success("Post deleted");
    },
    onError: () => toast.error("Failed to delete post"),
  });
}
