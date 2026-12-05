import Person from '../models/Person.js'

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export async function getAllPeople(req, res, next) {
  try {
    const { available, role } = req.query
    const filter = {}

    if (available === 'true') {
      filter.available = true
    } else if (available === 'false') {
      filter.available = false
    }

    if (typeof role === 'string' && role.trim() !== '') {
      filter.role = new RegExp(`^${escapeRegex(role.trim())}$`, 'i')
    }

    const result = await Person.find(filter)
    res.json(result)
  } catch (err) {
    next(err)
  }
}

export function getPersonById(req, res) {
  res.json(req.person)
}

export async function createPerson(req, res, next) {
  try {
    const { name, role, email, available = true } = req.body ?? {}

    const personData = {
      name: name.trim(),
      role: role.trim(),
      available: Boolean(available),
    }

    if (typeof email === 'string' && email.trim() !== '') {
      personData.email = email.trim().toLowerCase()
    }

    const newPerson = await Person.create(personData)
    res.status(201).json(newPerson)
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'A person with this email already exists.' })
    }
    next(err)
  }
}

export async function updatePerson(req, res, next) {
  try {
    const person = req.person
    const { name, role, email, available } = req.body ?? {}

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({ error: 'Name cannot be empty.' })
      }
      person.name = name.trim()
    }

    if (role !== undefined) {
      if (typeof role !== 'string' || role.trim() === '') {
        return res.status(400).json({ error: 'Role cannot be empty.' })
      }
      person.role = role.trim()
    }

    if (email !== undefined) {
      if (typeof email !== 'string' || email.trim() === '') {
        return res.status(400).json({ error: 'Email cannot be empty.' })
      }
      person.email = email.trim().toLowerCase()
    }

    if (available !== undefined) {
      person.available = Boolean(available)
    }

    await person.save()
    res.json(person)
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'A person with this email already exists.' })
    }
    next(err)
  }
}

export async function deletePerson(req, res, next) {
  try {
    await req.person.deleteOne()
    res.status(204).send()
  } catch (err) {
    next(err)
  }
}
