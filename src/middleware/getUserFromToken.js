import { getUser } from '../db/query/users'
import { verifyToken } from '../utils/jwt'

/**
 * Express middleware that parses a Bearer JWT from the `Authorization` header
 * and attaches the corresponding user record to `req.user`.
 * Invalid or missing tokens are ignored so public routes remain accessible;
 * protected routes enforce authentication via `requireUser`.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware callback.
 * @returns {Promise<void>}
 */
export default async function getUserFromToken(req, res, next) {
  const auth = req.get('Authorization')

  if (!auth || !auth.startsWith('Bearer ')) return next()

  const token = auth.split(' ')[1]

  try {
    const { id } = verifyToken(token)
    const user = await getUser(id)
    req.user = user
  } catch (e) {
    console.error(e)
  }

  next()
}
