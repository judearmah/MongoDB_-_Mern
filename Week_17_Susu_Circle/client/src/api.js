import axios from 'axios'

const TOKEN_KEY = 'susu_auth_token'
const USER_KEY = 'susu_auth_user'

export function getStoredAuth() {
  const token = localStorage.getItem(TOKEN_KEY)
  const rawUser = localStorage.getItem(USER_KEY)
  if (!token || !rawUser) return null
  try {
    return { token, user: JSON.parse(rawUser) }
  } catch {
    return null
  }
}

export function setStoredAuth({ token, user }) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 8000,
})

let unauthorizedHandler = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

// Attach the saved JWT token to every outgoing Axios request when logged in.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Clear expired/invalid auth on 401 responses from protected endpoints.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const requestUrl = error.config?.url ?? ''
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register')

    if (status === 401 && !isAuthEndpoint) {
      clearStoredAuth()
      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler()
      }
    }
    return Promise.reject(error)
  },
)

// Turns any axios error into one short sentence a person can read.
export function getErrorMessage(error) {
  if (error.response) {
    return error.response.data?.error ?? `The server answered with status ${error.response.status}.`
  }
  if (error.code === 'ECONNABORTED') {
    return 'The server took too long to answer. Please try again.'
  }
  if (error.request) {
    return 'Could not reach the server. Please make sure the API server is running.'
  }
  return error.message
}

export default api
