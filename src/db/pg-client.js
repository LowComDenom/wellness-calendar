import pg from 'pg'

const db = new pg.Client({
  connectionString: process.env.DB_URL,
  ssl: {
    rejectUnauthorized: false
  }
})

export default db
