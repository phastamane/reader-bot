import { TelegramClient } from '@mtcute/node'
import { env } from '../config/env.js'

export const tg = new TelegramClient({
  apiId: env.API_ID,
  apiHash: env.API_HASH,
})
