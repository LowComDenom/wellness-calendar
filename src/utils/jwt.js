import jwt from 'jsonwebtoken'

/**
 * Reads the JWT signing secret from `process.env.SECRET`.
 *
 * @returns {string} Configured JWT secret.
 * @throws {Error} When `SECRET` is not set in the environment.
 */
function getSecret() {
  const SECRET = process.env.SECRET
  if (!SECRET) throw new Error('SECRET environment varible missing.')
  return SECRET
}

/**
 * Signs a new JWT valid for 30 days.
 *
 * @param {object} payload - Claims payload to encode in the token (e.g. `{ id }`).
 * @returns {string} Signed JWT string.
 */
export function newToken(payload) {
  return jwt.sign(payload, getSecret(), { expiresIn: '30d' })
}

/**
 * Verifies a JWT signature and expiration and returns its decoded payload.
 *
 * @param {string} token - Raw JWT string.
 * @returns {string | import('jsonwebtoken').JwtPayload} Decoded token payload.
 */
export function verifyToken(token) {
  return jwt.verify(token, getSecret())
}
