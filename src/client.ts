import fs from 'fs/promises'
import { tg } from './api/connect.js'
import { groupTelegramMessages } from './utils/group-messages.js'
import { normalizeMessageGroup } from './utils/normalizePosts.js'

const self = await tg.start({})
const channelId = await tg.getChat('temalebedev').then((res) => res.id)
const messages = await tg.getHistory(channelId, { limit: 20 })
const grouped = groupTelegramMessages(messages)

try {
  const sortedMessages = []
  for (let el of grouped) {
    sortedMessages.push(normalizeMessageGroup(el))
  }
  const json = await JSON.stringify(sortedMessages, null, 2)
  await fs.writeFile('messages.json', json, 'utf-8')
} catch (error) {
  console.log(error)
}

console.log(`Logged in as ${self.displayName}`)
console.log(`Raw messages: ${messages.length}, groups: ${grouped.length}`)
