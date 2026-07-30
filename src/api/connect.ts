import { TelegramClient } from '@mtcute/node'
import { env } from '../config/env.js'
import fs from 'fs/promises'
const tg = new TelegramClient({
  apiId: env.API_ID,
  apiHash: env.API_HASH,
})
