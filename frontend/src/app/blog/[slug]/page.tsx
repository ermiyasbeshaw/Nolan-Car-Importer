"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { get } from "@/lib/api-client";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Clock, Eye, CalendarDays } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import type { BlogPost } from "@/types";
import { formatDate } from "@/lib/utils";

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data: post, isLoading, isError } = useQuery({
    queryKey: ["blog-post", slug],
    queryFn: () => get<BlogPost>(`/blog/posts/${slug}`),
    enabled: !!slug,
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <Skeleton className="h-4 w-32 mb-8" />
        <Skeleton className="h-10 w-3/4 mb-4" />
        <Skeleton className="h-4 w-1/2 mb-8" />
        <Skeleton className="aspect-video w-full rounded-2xl mb-8" />
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-4 w-full mb-3" />
        ))}
      </div>
    );
  }

  if (isError || !post) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-muted-foreground">
        <p className="text-lg">Post not found.</p>
        <Link href="/blog" className="text-primary hover:underline">← Back to Blog</Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      {/* Back */}
      <Link href="/blog" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Blog
      </Link>

      {/* Category */}
      <Badge variant="secondary" className="mb-4">{post.category.name}</Badge>

      {/* Title */}
      <h1 className="text-4xl font-extrabold leading-tight mb-4">{post.title}</h1>

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-8">
        <span className="flex items-center gap-1.5">
          <CalendarDays className="h-4 w-4" />
          {formatDate(post.published_at ?? post.created_at)}
        </span>
        {post.read_time && (
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" /> {post.read_time} min read
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <Eye className="h-4 w-4" /> {post.views_count} views
        </span>
      </div>

      {/* Featured Image */}
      {post.featured_image && (
        <div className="relative aspect-video overflow-hidden rounded-2xl mb-10 bg-muted">
          <Image
            src={post.featured_image}
            alt={post.title}
            fill
            className="object-cover"
            priority
          />
        </div>
      )}

      {/* Excerpt */}
      {post.excerpt && (
        <p className="text-lg text-muted-foreground border-l-4 border-primary pl-4 mb-8 italic">
          {post.excerpt}
        </p>
      )}

      {/* Content */}
      <div
        className="prose prose-neutral dark:prose-invert max-w-none
          prose-headings:font-bold prose-headings:tracking-tight
          prose-a:text-primary prose-a:no-underline hover:prose-a:underline
          prose-img:rounded-xl prose-blockquote:border-primary"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      {/* Tags */}
      {post.tags && (
        <div className="mt-10 pt-8 border-t">
          <p className="text-sm font-medium mb-3">Tags</p>
          <div className="flex flex-wrap gap-2">
            {post.tags.split(",").map(t => (
              <span key={t} className="rounded-full bg-muted px-3 py-1 text-xs">{t.trim()}</span>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
