import pg from 'pg'

// for web
const db = new pg.Client({
  connectionString: process.env.DB_URL,
  ssl: {
    rejectUnauthorized: false
  }
})

// for local
//const db = new pg.Client(process.env.DB_URL)

export default db
