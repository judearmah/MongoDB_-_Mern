import Note from '../models/Note.js'

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export async function getAllNotes(req, res, next) {
  try {
    const { pinned, q } = req.query
    const filter = {}

    if (pinned === 'true') {
      filter.pinned = true
    } else if (pinned === 'false') {
      filter.pinned = false
    }

    if (typeof q === 'string' && q.trim() !== '') {
      const pattern = new RegExp(escapeRegex(q.trim()), 'i')
      filter.$or = [{ title: pattern }, { body: pattern }, { category: pattern }]
    }

    const result = await Note.find(filter).sort({ pinned: -1, createdAt: -1 })
    res.json(result)
  } catch (err) {
    next(err)
  }
}

export function getNoteById(req, res) {
  res.json(req.note)
}

export async function createNote(req, res, next) {
  try {
    const { title, body = '', pinned = false, category } = req.body ?? {}

    const newNote = await Note.create({
      title: title.trim(),
      body: typeof body === 'string' ? body.trim() : '',
      pinned: Boolean(pinned),
      ownerId: req.user.id,
      ...(typeof category === 'string' && category.trim() !== '' ? { category: category.trim() } : {}),
    })

    res.status(201).json(newNote)
  } catch (err) {
    next(err)
  }
}

export async function updateNote(req, res, next) {
  try {
    const note = req.note
    const { title, body, pinned, category } = req.body ?? {}

    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim().length < 3) {
        return res.status(400).json({ error: 'Title must be at least 3 characters.' })
      }
      note.title = title.trim()
    }

    if (body !== undefined) {
      note.body = typeof body === 'string' ? body.trim() : String(body)
    }

    if (pinned !== undefined) {
      note.pinned = Boolean(pinned)
    }

    if (category !== undefined && typeof category === 'string' && category.trim() !== '') {
      note.category = category.trim()
    }

    await note.save()
    res.json(note)
  } catch (err) {
    next(err)
  }
}

export async function togglePinNote(req, res, next) {
  try {
    req.note.pinned = !req.note.pinned
    await req.note.save()
    res.json(req.note)
  } catch (err) {
    next(err)
  }
}

export async function deleteNote(req, res, next) {
  try {
    await req.note.deleteOne()
    res.status(204).send()
  } catch (err) {
    next(err)
  }
}
