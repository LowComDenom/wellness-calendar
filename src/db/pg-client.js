import pg from 'pg'

// for local
const db = new pg.Client(process.env.DB_URL)

export default db
