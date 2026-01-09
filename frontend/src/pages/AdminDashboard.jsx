import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import adminService from '../services/admin.service'
import { FaUsers, FaFileAlt, FaComment, FaCog, FaChartBar } from 'react-icons/fa'

const AdminDashboard = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const response = await adminService.getDashboardStats()
      setStats(response.data.data)
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center text-gray-600">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="flex items-center gap-3 mb-8">
          <FaChartBar className="text-blue-600 text-3xl" />
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        </div>

        <div className="flex flex-wrap gap-4 mb-8 pb-6 border-b">
          <Link
            to="/admin/users"
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <FaUsers />
            Manage Users
          </Link>
          <Link
            to="/admin/posts"
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <FaFileAlt />
            Manage Posts
          </Link>
          <Link
            to="/admin/comments"
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <FaComment />
            Manage Comments
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-lg p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold opacity-90">Users</h3>
              <FaUsers className="text-2xl opacity-80" />
            </div>
            <div className="text-4xl font-bold mb-2">{stats?.users?.total || 0}</div>
            <div className="flex justify-between text-sm opacity-90">
              <span>Active: {stats?.users?.active || 0}</span>
              <span>Inactive: {stats?.users?.inactive || 0}</span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold opacity-90">Posts</h3>
              <FaFileAlt className="text-2xl opacity-80" />
            </div>
            <div className="text-4xl font-bold mb-2">{stats?.posts?.total || 0}</div>
            <div className="flex justify-between text-sm opacity-90">
              <span>Active: {stats?.posts?.active || 0}</span>
              <span>Deleted: {stats?.posts?.deleted || 0}</span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-lg p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold opacity-90">Comments</h3>
              <FaComment className="text-2xl opacity-80" />
            </div>
            <div className="text-4xl font-bold mb-2">{stats?.comments?.total || 0}</div>
            <div className="flex justify-between text-sm opacity-90">
              <span>Active: {stats?.comments?.active || 0}</span>
              <span>Deleted: {stats?.comments?.deleted || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
