import axios from 'axios'

export const TEAM_TOKEN_STORAGE_KEY = 'team_auth_token'

const teamApi = axios.create({
  baseURL: 'http://localhost:4001',
})

teamApi.interceptors.request.use((config) => {
  const token = localStorage.getItem(TEAM_TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default teamApi
