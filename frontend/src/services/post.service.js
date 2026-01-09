import api from './api'

const postService = {
  async getAllPosts(page = 1, limit = 10, search = '') {
    return api.get('/posts', { params: { page, limit, search } })
  },

  async getPostById(id) {
    return api.get(`/posts/${id}`)
  },

  async getPostBySlug(slug) {
    return api.get(`/posts/slug/${slug}`)
  },

  async createPost(data) {
    return api.post('/posts', data)
  },

  async updatePost(id, data) {
    return api.put(`/posts/${id}`, data)
  },

  async deletePost(id) {
    return api.delete(`/posts/${id}`)
  },

  async getPostsByAuthor(authorId, page = 1, limit = 10) {
    return api.get(`/posts/author/${authorId}`, { params: { page, limit } })
  }
}

export default postService

