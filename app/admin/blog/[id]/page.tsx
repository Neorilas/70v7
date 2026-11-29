"use client"

import { useParams } from "next/navigation"
import { BlogPostForm } from "@/components/admin/BlogPostForm"

export default function AdminBlogEditPage() {
  const params = useParams()
  const postId = Number(params.id)

  return (
    <div>
      <h1 className="font-cinzel text-xl font-bold text-cream uppercase tracking-wider mb-6">
        Editar post
      </h1>
      <BlogPostForm postId={postId} />
    </div>
  )
}
