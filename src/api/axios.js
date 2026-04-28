// ============================================================
// INSTANCIA DE AXIOS
// Configuración base para todas las llamadas al backend
// ============================================================

import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor de request — agrega el token JWT automáticamente
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('taller-token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor de response — maneja errores globalmente
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('taller-token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api