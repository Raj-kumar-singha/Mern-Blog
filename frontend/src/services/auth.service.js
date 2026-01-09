import api from './api'

const authService = {
  async login(email, password) {
    return api.post('/auth/login', { email, password })
  },

  async register(username, email, password) {
    return api.post('/auth/register', { username, email, password })
  },

  async logout() {
    return api.post('/auth/logout')
  },

  async getCurrentUser() {
    const response = await api.get('/auth/me')
    return response.data.data
  },

  async refreshToken() {
    const refreshToken = localStorage.getItem('refreshToken')
    return api.post('/auth/refresh-token', { refreshToken })
  }
}

export default authService

