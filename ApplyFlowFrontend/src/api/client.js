const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiRequest(path, { method = 'GET', body, onUnauthorized } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    credentials: 'include',
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })

  let data
  try {
    data = await response.json()
  } catch {
    data = {}
  }

  if (!response.ok) {
    if (response.status === 401 && onUnauthorized) onUnauthorized()
    throw new ApiError(data.message || 'Something went wrong. Please try again.', response.status)
  }

  return data
}

export const authApi = {
  currentUser: () => apiRequest('/api/auth/me'),
  register: (body) => apiRequest('/api/auth/register', { method: 'POST', body }),
  login: (body) => apiRequest('/api/auth/login', { method: 'POST', body }),
  logout: () => apiRequest('/api/auth/logout', { method: 'POST' }),
}

export const applicationsApi = {
  list: (onUnauthorized) => apiRequest('/api/applications', { onUnauthorized }),
  create: (body, onUnauthorized) => apiRequest('/api/applications', {
    method: 'POST',
    body,
    onUnauthorized,
  }),
  update: (id, body, onUnauthorized) => apiRequest(`/api/applications/${id}`, {
    method: 'PATCH',
    body,
    onUnauthorized,
  }),
  remove: (id, onUnauthorized) => apiRequest(`/api/applications/${id}`, {
    method: 'DELETE',
    onUnauthorized,
  }),
}

export const ticketsApi = {
  list: (onUnauthorized) => apiRequest('/api/tickets', { onUnauthorized }),
  create: (body, onUnauthorized) => apiRequest('/api/tickets', {
    method: 'POST',
    body,
    onUnauthorized,
  }),
}

export const adminApi = {
  stats: (onUnauthorized) => apiRequest('/api/admin/stats', { onUnauthorized }),
  tickets: (onUnauthorized) => apiRequest('/api/admin/tickets', { onUnauthorized }),
  updateTicket: (id, body, onUnauthorized) => apiRequest(`/api/admin/tickets/${id}`, {
    method: 'PATCH',
    body,
    onUnauthorized,
  }),
}
