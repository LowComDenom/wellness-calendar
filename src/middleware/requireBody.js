/**
 * Checks that a value is a string containing at least one non-whitespace character.
 *
 * @param {unknown} value - Value to validate.
 * @returns {boolean} `true` if `value` is a non-blank string.
 */
export const isNonBlankString = (value) =>
  typeof value === 'string' && value.trim().length > 0

/**
 * Validates that a value is a real calendar date in strict `YYYY-MM-DD` ISO format.
 *
 * @param {unknown} value - Value to validate.
 * @returns {boolean} `true` if `value` represents a valid ISO calendar date.
 */
export function isIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
}

/**
 * Creates Express middleware that verifies `req.body` is a JSON object containing
 * all required non-empty fields and satisfying optional per-field validator functions.
 * Responds with HTTP `400` on validation failure.
 *
 * @param {string[]} requiredFields - Field names that must be present and non-blank in `req.body`.
 * @param {Record<string, (value: unknown) => boolean>} [validators={}] - Optional map of field names to predicate validators.
 * @returns {import('express').RequestHandler} Express middleware function.
 */
export default function requireBody(requiredFields, validators = {}) {
  return (req, res, next) => {
    const body = req.body

    if (body === null || typeof body !== 'object' || Array.isArray(body))
      return res.status(400).send('Request body must be JSON a object.')

    const missing = requiredFields.filter(
      (field) =>
        !Object.hasOwn(body, field) ||
        body[field] == null ||
        (typeof body[field] === 'string' && body[field].trim() === '')
    )

    if (missing.length > 0)
      return res.status(400).send(`Missing fields: ${missing.join(', ')}`)

    const invalid = Object.entries(validators)
      .filter(
        ([field, validate]) =>
          Object.hasOwn(body, field) && !validate(body[field])
      )
      .map(([field]) => field)

    if (invalid.length > 0)
      return res.status(400).send(`Invalid fields: ${invalid.join(', ')}`)

    next()
  }
}
