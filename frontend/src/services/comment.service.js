import api from './api'

const commentService = {
  async getCommentsByPost(postId, page = 1, limit = 20) {
    return api.get(`/comments/post/${postId}`, { params: { page, limit } })
  },

  async getCommentById(id) {
    return api.get(`/comments/${id}`)
  },

  async createComment(data) {
    return api.post('/comments', data)
  },

  async updateComment(id, data) {
    return api.put(`/comments/${id}`, data)
  },

  async deleteComment(id) {
    return api.delete(`/comments/${id}`)
  }
}

export default commentService

