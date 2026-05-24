import axios from 'axios'

const isDev = import.meta.env.DEV

const api = axios.create({
  baseURL: isDev ? 'http://localhost:8000' : '',
})

export const uploadLogFile = (file) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post('/logs/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export const getUploads = () => api.get('/logs/uploads')

export const getLogs = (params) => api.get('/logs', { params })

export const getAnalytics = (uploadId) => api.get(`/logs/analytics/${uploadId}`)
