const BASE = '/api'

async function request(method, path, body = null) {
  const opts = {
    method,
    credentials: 'include',
    headers: body instanceof FormData ? {} : { 'Content-Type': 'application/json' },
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : null,
  }
  const res = await fetch(BASE + path, opts)

  if (res.status === 401) {
    window.location.href = '/login'
    return
  }
  if (res.status === 204) return null
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Unknown error' }))
    throw new Error(err.detail || `Request failed: ${res.status}`)
  }
  return res.json()
}

export const api = {
  places: {
    list: (params = {}) => {
      const qs = new URLSearchParams(
        Object.fromEntries(Object.entries(params).filter(([, v]) => v != null)),
      ).toString()
      return request('GET', `/places/${qs ? '?' + qs : ''}`)
    },
    get: (id) => request('GET', `/places/${id}`),
    create: (data) => request('POST', '/places/', data),
    update: (id, data) => request('PATCH', `/places/${id}`, data),
    delete: (id, deleteFiles = true) => request('DELETE', `/places/${id}?delete_files=${deleteFiles}`),
    attachTag: (placeId, tagId) => request('POST', `/places/${placeId}/tags/${tagId}`),
    detachTag: (placeId, tagId) => request('DELETE', `/places/${placeId}/tags/${tagId}`),
    exportGeoJSON: () =>
      fetch(BASE + '/places/export/geojson', { credentials: 'include' }),
  },

  trips: {
    list: () => request('GET', '/trips'),
    get: (id) => request('GET', `/trips/${id}`),
    create: (data) => request('POST', '/trips', data),
    update: (id, data) => request('PATCH', `/trips/${id}`, data),
    delete: (id) => request('DELETE', `/trips/${id}`),
    addPlace: (tripId, placeId) => request('POST', `/trips/${tripId}/places/${placeId}`),
    removePlace: (tripId, placeId) => request('DELETE', `/trips/${tripId}/places/${placeId}`),
  },

  tags: {
    list: () => request('GET', '/tags'),
    create: (data) => request('POST', '/tags', data),
    update: (id, data) => request('PATCH', `/tags/${id}`, data),
    delete: (id) => request('DELETE', `/tags/${id}`),
  },

  media: {
    download: (data) => request('POST', '/media/download', data),
    pollJob: (jobId) => request('GET', `/media/jobs/${jobId}`),
    upload: (placeId, file) => {
      const form = new FormData()
      form.append('file', file)
      form.append('place_id', String(placeId))
      return request('POST', '/media/upload', form)
    },
    get: (id) => request('GET', `/media/${id}`),
    delete: (id) => request('DELETE', `/media/${id}`),
    fileUrl: (id) => `${BASE}/media/file/${id}`,
    thumbnailUrl: (id) => `${BASE}/media/thumbnail/${id}`,
  },

  styles: {
    list: () => request('GET', '/styles/'),
    upload: (file) => {
      const form = new FormData()
      form.append('file', file)
      return request('POST', '/styles/', form)
    },
    delete: (filename) => request('DELETE', `/styles/${filename}`),
  },

  webpages: {
    save: (data) => request('POST', '/webpages/', data),
    delete: (id) => request('DELETE', `/webpages/${id}`),
    fileUrl: (id) => `${BASE}/webpages/file/${id}`,
  },

  auth: {
    login: (password) => request('POST', '/auth/login', { password }),
    logout: () => request('POST', '/auth/logout'),
    status: () => request('GET', '/auth/status'),
  },
}
