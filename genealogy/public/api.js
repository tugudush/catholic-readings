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
    setComparePair: (firstPersonId, secondPersonId) =>
      request('/api/compare', {
        method: 'POST',
        body: JSON.stringify({ firstPersonId, secondPersonId }),
      }),
    addNote: (personId, text) =>
      request('/api/notes', {
        method: 'POST',
        body: JSON.stringify({ personId, text }),
      }),
    deleteNote: (noteId) =>
      request(`/api/notes/${encodeURIComponent(noteId)}`, { method: 'DELETE' }),
    resetState: (clearNotes = false) =>
      request('/api/reset', {
        method: 'POST',
        body: JSON.stringify({ clearNotes }),
      }),
    subscribe(onUpdate) {
      const events = new EventSource('/api/events')
      events.addEventListener('state', (event) => {
        try {
          onUpdate(JSON.parse(event.data))
        } catch {
          // ignore malformed event
        }
      })
      return () => events.close()
    },
  }
}
