"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useCreateBlogPost, useBlogCategories } from "@/hooks/use-blog";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required").regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and hyphens only"),
  excerpt: z.string().optional(),
  content: z.string().min(1, "Content is required"),
  category_id: z.string().uuid("Select a category"),
  tags: z.string().optional(),
  seo_title: z.string().optional(),
  seo_description: z.string().optional(),
  status: z.enum(["draft", "published"]),
  is_featured: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

const inputClass = "w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary";

export default function NewBlogPostPage() {
  const router = useRouter();
  const createPost = useCreateBlogPost();
  const { data: categories } = useBlogCategories();

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { status: "draft", is_featured: false },
  });

  const title = watch("title");

  // Auto-generate slug from title
  const handleTitleBlur = () => {
    const slug = title?.toLowerCase().trim().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") ?? "";
    setValue("slug", slug);
  };

  const onSubmit = (data: FormValues) => {
    createPost.mutate(data as any, {
      onSuccess: () => router.push("/admin/blog"),
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon"><Link href="/admin/blog"><ArrowLeft className="h-4 w-4" /></Link></Button>
        <div>
          <h1 className="text-2xl font-bold">New Blog Post</h1>
          <p className="text-sm text-muted-foreground">Create a new article</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="rounded-2xl border bg-card p-6 space-y-4">
          <h2 className="font-semibold text-lg">Post Details</h2>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Title *</label>
            <input
              className={inputClass}
              placeholder="Post title..."
              {...register("title")}
              onBlur={handleTitleBlur}
            />
            {errors.title && <p className="text-xs text-destructive mt-1">{errors.title.message}</p>}
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">URL Slug *</label>
            <input className={inputClass} placeholder="post-url-slug" {...register("slug")} />
            {errors.slug && <p className="text-xs text-destructive mt-1">{errors.slug.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Category *</label>
              <select className={inputClass} {...register("category_id")}>
                <option value="">Select category</option>
                {categories?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              {errors.category_id && <p className="text-xs text-destructive mt-1">{errors.category_id.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Status</label>
              <select className={inputClass} {...register("status")}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Excerpt</label>
            <textarea rows={2} className={`${inputClass} resize-none`} placeholder="Short description..." {...register("excerpt")} />
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Content *</label>
            <textarea rows={12} className={`${inputClass} resize-y font-mono text-xs`} placeholder="Write your post content here (supports HTML)..." {...register("content")} />
            {errors.content && <p className="text-xs text-destructive mt-1">{errors.content.message}</p>}
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Tags (comma separated)</label>
            <input className={inputClass} placeholder="import, cars, ethiopia" {...register("tags")} />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="accent-primary h-4 w-4" {...register("is_featured")} />
            <span className="text-sm">Feature this post</span>
          </label>
        </div>

        <div className="rounded-2xl border bg-card p-6 space-y-4">
          <h2 className="font-semibold text-lg">SEO</h2>
          <div>
            <label className="text-sm font-medium mb-1.5 block">SEO Title</label>
            <input className={inputClass} placeholder="Override title for search engines..." {...register("seo_title")} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">SEO Description</label>
            <textarea rows={3} className={`${inputClass} resize-none`} placeholder="Meta description for search engines..." {...register("seo_description")} />
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" loading={createPost.isPending}>
            <Save className="mr-2 h-4 w-4" />Save Post
          </Button>
        </div>
      </form>
    </div>
  );
}
