import { Database } from '@nozbe/watermelondb'
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite'
import { schema } from './schema'

// Database initialization is deferred until models are created
// Currently using repository pattern with mock data
let database: Database | null = null

export const getDatabase = (): Database => {
  if (!database) {
    const adapter = new SQLiteAdapter({
      schema,
    })
    database = new Database({
      adapter,
      modelClasses: [],
    })
  }
  return database
}
