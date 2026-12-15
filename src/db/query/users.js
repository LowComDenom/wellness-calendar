import bcrypt from 'bcryptjs'

import db from '../pg-client'

/**
 * Reads the bcrypt cost factor from `process.env.SALT_LVL` at request time.
 *
 * @returns {number} Bcrypt salt rounds.
 */
function getSaltRounds() {
  return Number(process.env.SALT_LVL ?? 10)
}

/**
 * Hashes a plaintext password and inserts a new user account.
 *
 * @param {string} username - Unique username for the new account.
 * @param {string} password - Plaintext password to hash with bcrypt.
 * @returns {Promise<{ id: number, username: string }>} The newly created user record without its password hash.
 */
export async function register(username, password) {
  const password_hash = await bcrypt.hash(password, getSaltRounds())

  const { rows: [user] } = await db.query(
    `
    insert into users (username, password_hash)
    values ($1, $2)
    returning id, username
    `,
    [username, password_hash]
  )

  return user
}

/**
 * Authenticates a user by username and plaintext password.
 *
 * @param {string} username - Account username to look up.
 * @param {string} password - Plaintext password to compare against the stored bcrypt hash.
 * @returns {Promise<{ id: number, username: string } | null>} The authenticated user without its password hash, or `null` if credentials are invalid.
 */
export async function login(username, password) {
  const { rows: [user] } = await db.query(
    `select id, username, password_hash from users where username = $1`,
    [username]
  )
  if (!user) return null

  const verified = await bcrypt.compare(password, user.password_hash)
  if (!verified) return null

  const { password_hash: _, ...safeUser } = user
  return safeUser
}

/**
 * Fetches a user's public profile by primary key.
 *
 * @param {number} id - User ID.
 * @returns {Promise<{ id: number, username: string } | undefined>} The matching user record, or `undefined` if not found.
 */
export async function getUser(id) {
  const { rows: [user] } = await db.query(
    `select id, username from users where id = $1`,
    [id]
  )

  return user
}
