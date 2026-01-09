import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import commentService from '../services/comment.service'
import { toast } from 'react-toastify'
import { FaTrash, FaUser, FaCalendarAlt, FaComment, FaEdit, FaTimes, FaSave } from 'react-icons/fa'

const CommentList = ({ postId, onCommentAdded }) => {
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editContent, setEditContent] = useState('')
  const { isAuthenticated, user } = useAuth()

  useEffect(() => {
    loadComments()
  }, [postId])

  const loadComments = async () => {
    try {
      const response = await commentService.getCommentsByPost(postId)
      setComments(response.data.data.comments)
    } catch (error) {
      console.error('Error loading comments:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!content.trim()) return

    setSubmitting(true)
    try {
      await commentService.createComment({ content, post: postId })
      setContent('')
      toast.success('Comment added successfully')
      loadComments()
      if (onCommentAdded) onCommentAdded()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add comment')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return

    try {
      await commentService.deleteComment(commentId)
      toast.success('Comment deleted successfully')
      loadComments()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete comment')
    }
  }

  const handleEdit = (comment) => {
    setEditingId(comment._id)
    setEditContent(comment.content)
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditContent('')
  }

  const handleUpdate = async (commentId) => {
    if (!editContent.trim()) {
      toast.error('Comment content cannot be empty')
      return
    }

    try {
      await commentService.updateComment(commentId, { content: editContent })
      toast.success('Comment updated successfully')
      setEditingId(null)
      setEditContent('')
      loadComments()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update comment')
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center text-gray-600">Loading comments...</div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <FaComment />
        Comments ({comments.length})
      </h3>

      {isAuthenticated && (
        <form onSubmit={handleSubmit} className="mb-8 pb-6 border-b">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a comment..."
            rows="3"
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-3"
          />
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? 'Submitting...' : 'Add Comment'}
          </button>
        </form>
      )}

      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-gray-600 text-center py-8">
            No comments yet. Be the first to comment!
          </p>
        ) : (
          comments.map((comment) => (
            <div
              key={comment._id}
              className="p-4 bg-gray-50 rounded-lg border-l-4 border-blue-500"
            >
              <div className="flex justify-between items-center mb-2">
                <strong className="text-gray-900 flex items-center gap-2">
                  <FaUser />
                  {comment.author?.username}
                </strong>
                <span className="text-xs text-gray-600 flex items-center gap-1">
                  <FaCalendarAlt />
                  {new Date(comment.createdAt).toLocaleDateString()}
                  {comment.updatedAt !== comment.createdAt && (
                    <span className="text-xs italic ml-1">(edited)</span>
                  )}
                </span>
              </div>

              {editingId === comment._id ? (
                <div className="mb-3">
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-2"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdate(comment._id)}
                      className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                    >
                      <FaSave />
                      Save
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="flex items-center gap-1 px-3 py-1 bg-gray-600 text-white text-sm rounded hover:bg-gray-700 transition-colors"
                    >
                      <FaTimes />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-gray-700 mb-3">{comment.content}</p>
              )}

              {(user?._id === comment.author?._id || user?.role === 'ADMIN') && editingId !== comment._id && (
                <div className="flex gap-2">
                  {user?._id === comment.author?._id && (
                    <button
                      onClick={() => handleEdit(comment)}
                      className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                    >
                      <FaEdit />
                      Edit
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(comment._id)}
                    className="flex items-center gap-1 px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors"
                  >
                    <FaTrash />
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default CommentList
