export function isValidNote(note) {
  return (
    note !== null &&
    typeof note === 'object' &&
    typeof note._id === 'string' &&
    typeof note.title === 'string' &&
    typeof note.body === 'string' &&
    typeof note.pinned === 'boolean' &&
    (note.category === undefined || typeof note.category === 'string')
  )
}

export function isValidNotes(data) {
  return Array.isArray(data) && data.every(isValidNote)
}

// category is optional, so notes saved by earlier versions still load.
export function normaliseNotes(notes) {
  return notes.map((note) => ({ ...note, category: note.category ?? 'general' }))
}
