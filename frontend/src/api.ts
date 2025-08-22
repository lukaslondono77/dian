import axios from 'axios'

export const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE || 'http://localhost:8000' })

export async function login(email: string, password: string) {
  const { data } = await api.post('/api/v1/auth/login', { email, password })
  return data
}

export async function uploadFiles(files: File[]) {
  const form = new FormData()
  files.forEach(f => form.append('files', f))
  const { data } = await api.post('/api/v1/uploads', form, { headers: { 'Content-Type': 'multipart/form-data' } })
  return data as { batch_id: number; upload_ids: number[] }
}

export async function listReportDownloads(uploadId: number) {
  const { data } = await api.get('/api/v1/reports/downloads', { params: { upload_id: uploadId } })
  return data as { report_type: string; bytes: number; url: string }[]
}


