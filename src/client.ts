import { savePostsToDatabase } from './database/importPosts.js'
import { tg } from './api/connect.js'
import { groupTelegramMessages } from './utils/group-messages.js'
import { normalizeMessageGroup } from './utils/normalizePosts.js'

const self = await tg.start({})
const channelId = await tg.getChat('temalebedev').then((res) => res.id)
const messages = await tg.getHistory(channelId, { limit: 20 })
const grouped = groupTelegramMessages(messages)

try {
  const sortedMessages = grouped.map(normalizeMessageGroup)
  await savePostsToDatabase(sortedMessages)
} catch (error) {
  console.log(error)
}

console.log(`Logged in as ${self.displayName}`)
console.log(`Raw messages: ${messages.length}, groups: ${grouped.length}`)
