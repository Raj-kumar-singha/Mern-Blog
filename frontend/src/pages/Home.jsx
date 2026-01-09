import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import postService from '../services/post.service'
import { FaSearch, FaUser, FaCalendarAlt, FaArrowRight } from 'react-icons/fa'

const Home = () => {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState(null)
  const [search, setSearch] = useState('')

  useEffect(() => {
    loadPosts()
  }, [page, search])

  const loadPosts = async () => {
    setLoading(true)
    try {
      const response = await postService.getAllPosts(page, 10, search)
      setPosts(response.data.data.posts)
      setPagination(response.data.data.pagination)
    } catch (error) {
      console.error('Error loading posts:', error)
      // Don't set posts to empty on error, keep previous state
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        console.error('Backend server is not running. Please start the backend server on port 5000.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    loadPosts()
  }

  if (loading && posts.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center text-gray-600">Loading posts...</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-gray-900">Latest Posts</h1>
        <form onSubmit={handleSearch} className="flex gap-2 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            type="submit"
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <FaSearch />
            Search
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {loading && posts.length === 0 ? (
          <div className="col-span-full text-center text-gray-600 py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            Loading posts...
          </div>
        ) : posts.length === 0 && !loading ? (
          <div className="col-span-full text-center text-gray-600 py-12">
            <p className="text-lg mb-2">No posts found.</p>
            <p className="text-sm text-gray-500">
              {search ? 'Try a different search term.' : 'Be the first to create a post!'}
            </p>
          </div>
        ) : (
          posts.map((post) => (
            <div
              key={post._id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <Link to={`/post/${post.slug}`}>
                <h2 className="text-xl font-semibold text-gray-900 mb-3 hover:text-blue-600 transition-colors">
                  {post.title}
                </h2>
              </Link>
              <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                <span className="flex items-center gap-1">
                  <FaUser />
                  {post.author?.username}
                </span>
                <span className="flex items-center gap-1">
                  <FaCalendarAlt />
                  {new Date(post.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="text-gray-700 mb-4 line-clamp-3">
                {post.content.substring(0, 150)}...
              </p>
              <Link
                to={`/post/${post.slug}`}
                className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
              >
                Read more
                <FaArrowRight className="text-sm" />
              </Link>
            </div>
          ))
        )}
      </div>

      {pagination && pagination.pages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-8">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>
          <span className="text-gray-700">
            Page {page} of {pagination.pages}
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page === pagination.pages}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}

export default Home
