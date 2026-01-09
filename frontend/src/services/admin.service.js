import api from './api'

const adminService = {
  async getDashboardStats() {
    return api.get('/admin/dashboard')
  },

  async getAllUsers(page = 1, limit = 10, search = '') {
    return api.get('/admin/users', { params: { page, limit, search } })
  },

  async deleteUser(id) {
    return api.delete(`/admin/users/${id}`)
  },

  async toggleUserStatus(id) {
    return api.patch(`/admin/users/${id}/toggle-status`)
  },

  async getAllPosts(page = 1, limit = 10, search = '') {
    return api.get('/admin/posts', { params: { page, limit, search } })
  },

  async getAllComments(page = 1, limit = 20) {
    return api.get('/admin/comments', { params: { page, limit } })
  }
}

export default adminService

