export function createClient({ onError = () => {} } = {}) {
  async function request(path, options = {}) {
    const response = await fetch(path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      const msg = data.message || `Request failed (${response.status})`
      onError(msg)
      throw new Error(msg)
    }
    return data
  }

  return {
    loadState: () => request('/api/state'),
    updateView: (patch) => request('/api/view', { method: 'POST', body: JSON.stringify(patch) }),
    setComparePair: (firstPlaceId, secondPlaceId) =>
      request('/api/compare', {
        method: 'POST',
        body: JSON.stringify({ firstPlaceId, secondPlaceId }),
      }),
    addNote: (placeId, text) =>
      request('/api/notes', {
        method: 'POST',
        body: JSON.stringify({ placeId, text }),
      }),
    deleteNote: (noteId) =>
      request(`/api/notes/${encodeURIComponent(noteId)}`, { method: 'DELETE' }),
    resetState: (clearNotes = false) =>
      request('/api/reset', {
        method: 'POST',
        body: JSON.stringify({ clearNotes }),
      }),
    subscribe(onUpdate) {
      const source = new EventSource('/api/events')
      source.addEventListener('state', (ev) => {
        try {
          onUpdate(JSON.parse(ev.data))
        } catch {
          // ignore malformed event
        }
      })
      return () => source.close()
    },
  }
}
