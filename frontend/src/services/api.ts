import axios from 'axios'
import keycloak from '../auth/keycloak'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(async config => {
  if (keycloak.authenticated) {
    await keycloak.updateToken(30)
    if (keycloak.token) config.headers.Authorization = `Bearer ${keycloak.token}`
  }
  return config
})

api.interceptors.response.use(response => response, error => {
  if (error.response?.status === 401 && keycloak.authenticated) {
    keycloak.clearToken()
    if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
      window.location.assign('/login')
    }
  }
  return Promise.reject(error)
})

export default api