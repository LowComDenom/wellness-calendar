import pg from 'pg'

/*
const db = new pg.Client({
  connectionString: process.env.DB_URL,
  ssl: {
    rejectUnauthorized: false
  }
})
*/

const db = new pg.Client(process.env.DB_URL)

export default db
