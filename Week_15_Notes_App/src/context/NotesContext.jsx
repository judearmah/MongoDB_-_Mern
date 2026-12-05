import { useState } from 'react'
import api from '../api'
import useFetch from '../hooks/useFetch'
import { NotesContext } from './NotesContextObject'
import { isValidNotes, normaliseNotes } from '../utils/noteData'

const EMPTY_NOTES = []

function parseNotes(data) {
  if (!isValidNotes(data)) throw new Error('The notes response is not in the expected format.')
  return normaliseNotes(data)
}

function getRequestErrorMessage(caught, fallback) {
  if (caught.response?.status === 401) {
    return 'Please log in to create, edit, or delete notes.'
  }
  if (caught.response) return `The server answered with status ${caught.response.status}.`
  if (caught.request) return 'Could not reach the server. Check that notes-api is running on port 4000.'
  return caught.message || fallback
}

// Holds the notes and every server-backed way of changing them, so pages and components
// can use them through useNotes() instead of props.
export function NotesProvider({ children }) {
  const [savingKeys, setSavingKeys] = useState({})
  const [actionError, setActionError] = useState('')

  const {
    data: fetchedNotes,
    setData: setNotes,
    status,
    error,
    retry,
  } = useFetch('/notes', { transform: parseNotes })

  const notes = fetchedNotes ?? EMPTY_NOTES
  const isSaving = Object.keys(savingKeys).length > 0

  function isKeySaving(key) {
    return Boolean(savingKeys[key])
  }

  function clearActionError() {
    setActionError('')
  }

  async function runSaving(key, task, fallbackError) {
    setActionError('')
    setSavingKeys((current) => ({ ...current, [key]: true }))
    try {
      return await task()
    } catch (caught) {
      setActionError(getRequestErrorMessage(caught, fallbackError))
      return null
    } finally {
      setSavingKeys((current) => {
        const next = { ...current }
        delete next[key]
        return next
      })
    }
  }

  // Posts a new note to the server and adds the saved note to the list.
  async function addNote(values) {
    const payload = {
      title: values.title.trim(),
      body: values.body.trim(),
      pinned: values.pinned,
      category: values.category,
    }
    const saved = await runSaving(
      'add',
      async () => {
        const { data } = await api.post('/notes', payload)
        const [normalised] = normaliseNotes([data])
        setNotes((current) => [...(current ?? []), normalised])
        return normalised
      },
      'Could not save the note.',
    )
    return saved ? saved._id : null
  }

  async function updateNote(id, values) {
    const payload = {
      title: values.title.trim(),
      body: values.body.trim(),
      pinned: values.pinned,
      category: values.category,
    }
    const updated = await runSaving(
      `edit-${id}`,
      async () => {
        const { data } = await api.patch(`/notes/${id}`, payload)
        const [normalised] = normaliseNotes([data])
        setNotes((current) => (current ?? []).map((note) => (note._id === id ? normalised : note)))
        return normalised
      },
      'Could not update the note.',
    )
    return Boolean(updated)
  }

  async function deleteNote(id) {
    const deleted = await runSaving(
      `delete-${id}`,
      async () => {
        await api.delete(`/notes/${id}`)
        setNotes((current) => (current ?? []).filter((note) => note._id !== id))
        return true
      },
      'Could not delete the note.',
    )
    return Boolean(deleted)
  }

  async function togglePin(id) {
    const target = notes.find((note) => note._id === id)
    if (!target) return false
    const updated = await runSaving(
      `pin-${id}`,
      async () => {
        const { data } = await api.patch(`/notes/${id}/pin`)
        const [normalised] = normaliseNotes([data])
        setNotes((current) => (current ?? []).map((note) => (note._id === id ? normalised : note)))
        return normalised
      },
      'Could not update pin status.',
    )
    return Boolean(updated)
  }

  async function clearAll() {
    const cleared = await runSaving(
      'clear',
      async () => {
        await Promise.all(notes.map((note) => api.delete(`/notes/${note._id}`)))
        setNotes([])
        return true
      },
      'Could not clear all notes.',
    )
    return Boolean(cleared)
  }

  const value = {
    notes,
    status,
    error,
    retry,
    isSaving,
    isKeySaving,
    actionError,
    clearActionError,
    addNote,
    updateNote,
    deleteNote,
    togglePin,
    clearAll,
  }

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>
}
