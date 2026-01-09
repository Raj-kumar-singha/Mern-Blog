import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import postService from '../services/post.service'
import CommentList from '../components/CommentList'
import { toast } from 'react-toastify'
import { FaEdit, FaTrash, FaUser, FaCalendarAlt, FaEye } from 'react-icons/fa'

const PostDetail = () => {
  const { slug } = useParams()
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPost()
  }, [slug])

  const loadPost = async () => {
    try {
      const response = await postService.getPostBySlug(slug)
      setPost(response.data.data)
    } catch (error) {
      toast.error('Post not found')
      navigate('/')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) return

    try {
      await postService.deletePost(post._id)
      toast.success('Post deleted successfully')
      navigate('/')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete post')
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center text-gray-600">Loading...</div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center text-gray-600">Post not found</div>
      </div>
    )
  }

  const canEdit = isAuthenticated && (user?._id === post.author?._id || user?.role === 'ADMIN')

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <article className="bg-white rounded-lg shadow-md p-8 mb-8">
        <div className="mb-6 pb-6 border-b">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">{post.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-4">
            <span className="flex items-center gap-1">
              <FaUser />
              {post.author?.username}
            </span>
            <span className="flex items-center gap-1">
              <FaCalendarAlt />
              {new Date(post.createdAt).toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1">
              <FaEye />
              {post.views} views
            </span>
          </div>
          {canEdit && (
            <div className="flex gap-3 mt-4">
              <Link
                to={`/post/edit/${post._id}`}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                <FaEdit />
                Edit
              </Link>
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
              >
                <FaTrash />
                Delete
              </button>
            </div>
          )}
        </div>

        <div className="prose max-w-none text-gray-700 leading-relaxed">
          {post.content.split('\n').map((paragraph, index) => (
            <p key={index} className="mb-4">{paragraph}</p>
          ))}
        </div>
      </article>

      <CommentList postId={post._id} />
    </div>
  )
}

export default PostDetail
