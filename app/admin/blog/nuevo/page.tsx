import { BlogPostForm } from "@/components/admin/BlogPostForm"

export default function AdminBlogNuevoPage() {
  return (
    <div>
      <h1 className="font-cinzel text-xl font-bold text-cream uppercase tracking-wider mb-6">
        Nuevo post
      </h1>
      <BlogPostForm />
    </div>
  )
}
