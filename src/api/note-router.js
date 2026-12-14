import express from 'express'
const router = express.Router()
export default router

import {
  newNote, patchNote, deleteNote,
  getNotes, getNote, getNotesByDate
} from '../db/query/notes'
import requireBody, { isIsoDate } from '../middleware/requireBody'
import requireUser from '../middleware/requireUser'

const FIELDS_BY_TYPE = {
  NUTRITION: [
    'Meal type',
    'Planned meal time',
    'Actual meal time',
    'Pre-meal assessment',
    'Meal details',
    'Post-meal reflection',
    'Grain, starch, sugar present?',
    'Walked after meal?',
  ],
  FITNESS: ['Activity', 'Duration', 'How did it feel?'],
  HYDRATION: ['Fluid type', 'Volume'],
}

const ALLOWED_TYPES = Object.keys(FIELDS_BY_TYPE)

/**
 * Validates that a note type is a non-empty string matching one of the supported categories.
 *
 * @param {unknown} value - Raw `type` value from a request payload.
 * @returns {boolean} `true` if `value` normalizes to an allowed note type.
 */
const isValidNoteType = (value) =>
  typeof value === 'string' && ALLOWED_TYPES.includes(value.trim().toUpperCase())

/**
 * Strips any fields whose `title` is not compatible with the target note type.
 *
 * @param {string} type - Normalized uppercase note type (`NUTRITION`, `FITNESS`, or `HYDRATION`).
 * @param {Array<{ title?: unknown, value?: unknown }>} fields - Incoming field entries.
 * @returns {Array<{ title: string, value: unknown }>} Compatible field entries with defaulted values.
 */
function filterCompatibleFields(type, fields) {
  const allowed = new Set(FIELDS_BY_TYPE[type] ?? [])
  return fields
    .filter(
      (field) =>
        field !== null &&
        typeof field === 'object' &&
        typeof field.title === 'string' &&
        allowed.has(field.title)
    )
    .map(({ title, value }) => ({ title, value: value ?? '' }))
}

router.use(requireUser)

router.get('/', async (req, res) => {
  const notes = await getNotes(req.user.id)

  if (notes.length <= 0) return res.status(200).send([])

  res.status(200).send(notes)
})

router.post('/', requireBody(
  ['date', 'type', 'fields'],
  {
    date: isIsoDate,
    type: isValidNoteType,
    fields: Array.isArray
  }),
  async(req, res) => {
    const type = req.body.type.trim().toUpperCase()
    const note = await newNote(req.user.id, {
      ...req.body,
      type,
      fields: filterCompatibleFields(type, req.body.fields),
    })
    res.status(201).send(note)
})

router.param('date', async (req, res, next, date) => {
  if (!isIsoDate(date)) return res.status(400).send(`Invalid date format: ${date}`)
  
  req.notes = await getNotesByDate(req.user.id, date)
  next()
})

router.get('/by-date/:date', (req, res) => {
  res.status(200).send(req.notes)
})

router.param('id', async (req, res, next, id) => {
  if (!/^\d+$/.test(id)) return res.status(400).send('Invalid note id.')
  
  const note = await getNote(Number(id))

  if (!note) return res.status(404).send('Note not found.')

  if (note.user_id !== req.user.id)
    return res.status(403).send('Authentication error.')

  req.note = note

  next()
})

router.get('/by-id/:id', async (req, res) => {
  res.status(200).send(req.note)
})

router.delete('/by-id/:id', async (req, res) => {
  await deleteNote(req.note.id)
  res.status(204).end()
})

router.patch('/by-id/:id', requireBody(
  ['date', 'type', 'fields'],
  {
    date: isIsoDate,
    type: isValidNoteType,
    fields: Array.isArray
  }),
  async (req, res) => {
    const type = req.body.type.trim().toUpperCase()
    const note = await patchNote(req.note.id, {
      ...req.body,
      type,
      fields: filterCompatibleFields(type, req.body.fields),
    })
    res.status(201).send(note)
})
