import axios from 'axios'

// ─────────────────────────────────────────────
// API Base URL
// ─────────────────────────────────────────────
// Load from Vite env, with a fallback to localhost
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

const api = axios.create({
  baseURL: API_URL,
  // ✅ No Content-Type here — axios will set it automatically:
  // - application/json for plain objects
  // - multipart/form-data for FormData
})
/*
|--------------------------------------------------------------------------
| REQUEST INTERCEPTOR
|--------------------------------------------------------------------------
| Attach the JWT access token to every outgoing request (if present).
*/
api.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem('access_token')

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }

    return config
  },
  (error) => Promise.reject(error)
)

/*
|--------------------------------------------------------------------------
| RESPONSE INTERCEPTOR
|--------------------------------------------------------------------------
| Handles 401 Unauthorized:
|
| 1. Attempt to refresh the access token using the refresh token.
| 2. Retry the original request with the new token.
| 3. If refresh fails, log the user out.
|
| Note: The refresh call itself is excluded from the retry loop to
| prevent infinite recursion.
*/
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config

    // If we don't have a response (network error), reject immediately
    if (!error.response) {
      return Promise.reject(error)
    }

    // If it's a 401 AND not a refresh call AND not already retried
    const isRefreshCall = originalRequest?.url?.includes('/auth/refresh/')

    if (
      error.response.status === 401 &&
      !originalRequest._retry &&
      !isRefreshCall
    ) {
      if (isRefreshing) {
        // Queue this request until refresh completes
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            return api(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      const refreshToken = localStorage.getItem('refresh_token')

      if (!refreshToken) {
        // No refresh token → log out
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        window.dispatchEvent(new Event('auth:logout'))
        window.location.href = '/login'
        return Promise.reject(error)
      }

      try {
        const response = await axios.post(`${API_URL}/auth/refresh/`, {
          refresh: refreshToken,
        })

        const newAccessToken = response.data.access

        localStorage.setItem('access_token', newAccessToken)

        // Update the default header for all future requests
        api.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`

        // Update the failed request
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`

        // Retry all queued requests
        processQueue(null, newAccessToken)

        // Retry the original request
        return api(originalRequest)
      } catch (refreshError) {
        // Refresh failed → log out
        processQueue(refreshError, null)

        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')

        window.dispatchEvent(new Event('auth:logout'))
        window.location.href = '/login'

        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default api