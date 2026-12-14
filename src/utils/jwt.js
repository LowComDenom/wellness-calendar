import jwt from 'jsonwebtoken'

function getSecret() {
  const SECRET = process.env.SECRET
  if (!SECRET) throw new Error('SECRET environment varible missing.')
  return SECRET
}


export function newToken(payload) {
  return jwt.sign(payload, getSecret(), { expiresIn: '30d' })
}

export function verifyToken(token) {
  return jwt.verify(token, getSecret())
}
