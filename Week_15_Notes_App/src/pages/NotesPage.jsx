import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import api from '../api'
import DataGate from '../components/DataGate'
import NoteForm from '../components/NoteForm'
import NoteList from '../components/NoteList'
import useNotes from '../hooks/useNotes'
import { normaliseNotes } from '../utils/noteData'

function NotesPage() {
  const { notes, addNote, clearAll, isKeySaving } = useNotes()
  const [lastAddedId, setLastAddedId] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState('')

  const trimmedQuery = searchQuery.trim()
  const lastAdded = notes.find((note) => note._id === lastAddedId)
  const isClearing = isKeySaving('clear')

  useEffect(() => {
    if (!trimmedQuery) return undefined

    const controller = new AbortController()
    const timerId = setTimeout(async () => {
      setIsSearching(true)
      setSearchError('')
      try {
        const { data } = await api.get('/notes?q=' + encodeURIComponent(trimmedQuery), {
          signal: controller.signal,
        })
        setSearchResults(normaliseNotes(data))
      } catch (caught) {
        if (axios.isCancel(caught) || caught.name === 'AbortError' || caught.name === 'CanceledError') {
          return
        }
        if (caught.response) {
          setSearchError(`The server answered with status ${caught.response.status}.`)
        } else if (caught.request) {
          setSearchError('Could not reach the server. Check that notes-api is running on port 4000.')
        } else {
          setSearchError(caught.message || 'Could not search notes.')
        }
      } finally {
        if (!controller.signal.aborted) setIsSearching(false)
      }
    }, 200)

    return () => {
      clearTimeout(timerId)
      controller.abort()
    }
  }, [trimmedQuery, notes])

  async function handleAddNote(values) {
    const newId = await addNote(values)
    if (newId !== null) setLastAddedId(newId)
    return newId !== null
  }

  function handleSearchChange(event) {
    const next = event.target.value
    setSearchQuery(next)
    if (!next.trim()) {
      setSearchResults(null)
      setSearchError('')
      setIsSearching(false)
    }
  }

  function clearSearch() {
    setSearchQuery('')
    setSearchResults(null)
    setSearchError('')
    setIsSearching(false)
  }

  const notesById = new Map(notes.map((note) => [note._id, note]))
  const displayedNotes =
    trimmedQuery && searchResults !== null
      ? searchResults.map((item) => notesById.get(item._id) ?? item).filter((item) => notesById.has(item._id))
      : notes

  return (
    <DataGate>
      <div className="space-y-6">
        <h1 className="sr-only">All notes</h1>
        <NoteForm onSubmit={handleAddNote} />

        {lastAdded && (
          <p role="status" className="rounded-md bg-indigo-50 px-4 py-3 text-sm text-indigo-800">
            Added &ldquo;{lastAdded.title}&rdquo; to your notes.{' '}
            <Link
              to={`/note/${lastAdded._id}`}
              className="font-medium underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              View note
            </Link>
          </p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <form onSubmit={(event) => event.preventDefault()} className="flex flex-1 items-center gap-2">
            <label htmlFor="search-notes" className="sr-only">
              Search notes
            </label>
            <input
              id="search-notes"
              type="search"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search notes..."
              className="w-full max-w-sm rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={clearSearch}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                Clear
              </button>
            )}
          </form>

          {notes.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              disabled={isClearing}
              className="self-end rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-red-400 hover:text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
            >
              {isClearing ? 'Saving...' : 'Clear all'}
            </button>
          )}
        </div>

        {isSearching && (
          <p role="status" className="text-sm text-slate-500">
            Searching notes...
          </p>
        )}

        {searchError && (
          <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {searchError}
          </p>
        )}

        <NoteList
          notes={displayedNotes}
          emptyMessage={trimmedQuery ? `No notes matching "${trimmedQuery}"` : 'No notes yet'}
        />
      </div>
    </DataGate>
  )
}

export default NotesPage
