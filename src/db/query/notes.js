import db from '../pg-client'

/**
 * Inserts a new note for a user, normalizing `type` to trimmed uppercase in SQL.
 *
 * @param {number} user_id - Owner user ID.
 * @param {{ date: string, title?: string, description?: string, type: string, fields: Array<{ title: string, value: string }> }} note_data - Note payload to store.
 * @returns {Promise<{ id: number, user_id: number, date: string, title: string | null, description: string | null, type: string, fields: Array<{ title: string, value: string }> }>} The inserted note with `date` formatted as `YYYY-MM-DD`.
 */
export async function newNote(user_id, note_data) {
  const { date, title, description, type, fields } = note_data

  const { rows: [note] } = await db.query(
    `
    insert into notes (user_id, date, title, description, type, fields)
    values ($1, $2, $3, $4, upper(trim($5)), $6)
    returning
      id,
      user_id,
      to_char(date, 'YYYY-MM-DD') as date,
      title,
      description,
      type,
      fields
    `,
    [user_id, date, title, description, type, JSON.stringify(fields)]
  )

  return note
}

/**
 * Fetches a single note by its primary key.
 *
 * @param {number} id - Note ID.
 * @returns {Promise<object | undefined>} The matching note record with `date` formatted as `YYYY-MM-DD`, or `undefined` if not found.
 */
export async function getNote(id) {
  const { rows: [note] } = await db.query(
    `select id, user_id, to_char(date, 'YYYY-MM-DD') as date, title, description, type, fields
    from notes where id = $1`,
    [id]
  )

  return note
}

/**
 * Fetches all notes belonging to a user.
 *
 * @param {number} user_id - Owner user ID.
 * @returns {Promise<Array<object>>} Array of the user's notes with `date` formatted as `YYYY-MM-DD`.
 */
export async function getNotes(user_id) {
  const { rows: notes } = await db.query(
    `select id, user_id, to_char(date, 'YYYY-MM-DD') as date, title, description, type, fields
    from notes where user_id = $1`,
    [user_id]
  )

  return notes
}

/**
 * Fetches all notes belonging to a user on a specific calendar date.
 *
 * @param {number} user_id - Owner user ID.
 * @param {string} date - Target date in `YYYY-MM-DD` format.
 * @returns {Promise<Array<object>>} Array of matching notes for the specified date.
 */
export async function getNotesByDate(user_id, date) {
  const { rows: notes } = await db.query(
    `select id, user_id, to_char(date, 'YYYY-MM-DD') as date, title, description, type, fields
    from notes where user_id = $1 and date = $2`,
    [user_id, date]
  )

  return notes
}

/**
 * Updates an existing note's fields, normalizing `type` to trimmed uppercase in SQL.
 *
 * @param {number} id - ID of the note to update.
 * @param {{ date: string, title?: string, description?: string, type: string, fields: Array<{ title: string, value: string }> }} updates - Replacement note fields.
 * @returns {Promise<object | undefined>} The updated note record with `date` formatted as `YYYY-MM-DD`.
 */
export async function patchNote(id, updates) {
  const { date, title, description, type, fields } = updates

  const { rows: [note] } = await db.query(
    `update notes
    set date = $2, title = $3, description = $4, type = upper(trim($5)), fields = $6
    where id = $1
    returning
      id,
      user_id,
      to_char(date, 'YYYY-MM-DD') as date,
      title,
      description,
      type,
      fields
    `,
    [id, date, title, description, type, JSON.stringify(fields)]
  )

  return note
}

/**
 * Permanently deletes a note by ID.
 *
 * @param {number} id - ID of the note to delete.
 * @returns {Promise<object | undefined>} The deleted note row, or `undefined` if no row matched.
 */
export async function deleteNote(id) {
  const { rows: [note] } = await db.query(
    `delete from notes where id = $1 returning *`,
    [id]
  )

  return note
}
