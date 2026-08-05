import { drizzle } from 'drizzle-orm/better-sqlite3'
import Database from 'better-sqlite3'
import * as schema from './schema.js'

// Создаём подключение
const sqlite = new Database('reader-bot.db')
export const db = drizzle(sqlite, { schema })
