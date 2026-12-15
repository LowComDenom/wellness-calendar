import pg from 'pg'

/**
 * Builds `pg.Client` connection options from `process.env.DB_URL`.
 * Enables SSL with `rejectUnauthorized: false` for remote hosts while leaving
 * local connections (`localhost` / `127.0.0.1`) unencrypted unless required via `sslmode`.
 *
 * @returns {import('pg').ClientConfig} PostgreSQL client configuration.
 */
function createClientConfig() {
  const connectionString = process.env.DB_URL

  if (!connectionString) {
    return {}
  }

  let isLocal = false
  try {
    const { hostname, searchParams } = new URL(connectionString)
    const sslMode = searchParams.get('sslmode')
    isLocal =
      (hostname === 'localhost' || hostname === '127.0.0.1') &&
      sslMode !== 'require' &&
      sslMode !== 'verify-ca' &&
      sslMode !== 'verify-full'
  } catch {
    // Default to SSL enabled if DB_URL is not a standard URL
  }

  return isLocal
    ? { connectionString }
    : {
        connectionString,
        ssl: {
          rejectUnauthorized: false,
        },
      }
}

/**
 * Creates a fresh `pg.Client` instance configured for the current environment.
 *
 * @returns {import('pg').Client} Unconnected PostgreSQL client.
 */
export function createClient() {
  return new pg.Client(createClientConfig())
}

const db = {
  /**
   * Executes a single parameterized SQL query using a fresh per-query connection
   * so no sockets are opened in global scope or shared across Worker requests.
   *
   * @param {string} text - Parameterized SQL statement.
   * @param {unknown[]} [params] - Positional query parameters.
   * @returns {Promise<import('pg').QueryResult>} PostgreSQL query result.
   */
  async query(text, params) {
    const client = createClient()
    await client.connect()
    try {
      return await client.query(text, params)
    } finally {
      await client.end()
    }
  },
  async connect() {},
  async end() {},
}

export default db
