/**
 * Express middleware that guards protected routes by requiring `req.user` to be set.
 * Responds with HTTP `401` if the request is unauthenticated.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware callback.
 * @returns {Promise<void>}
 */
export default async function requireUser(req, res, next) {
  if (!req.user) return res.status(401).send('Unauthorized.')
  next()
}
