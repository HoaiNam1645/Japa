import BlogEditor from '@/components/admin/blog/BlogEditor'
import { blogPosts } from '@/data/blog'

export default async function EditBlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const post = blogPosts.find(item => item.id === id)
  return <BlogEditor initialPost={post} postId={id} />
}
