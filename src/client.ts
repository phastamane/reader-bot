import { savePostsToDatabase } from './database/importPosts.js'
import { tg } from './api/connect.js'
import { groupTelegramMessages } from './utils/group-messages.js'
import { normalizeMessageGroup } from './utils/normalizePosts.js'

const self = await tg.start({})
const channelId = -1002322400017
const messages = []
for await (const message of tg.iterHistory(channelId)) {
  messages.push(message)
}
const grouped = groupTelegramMessages(messages)

try {
  const sortedMessages = grouped.map(normalizeMessageGroup)
  await savePostsToDatabase(sortedMessages)
} catch (error) {
  console.log(error)
}

console.log(`Logged in as ${self.displayName}`)
console.log(`Raw messages: ${messages.length}, groups: ${grouped.length}`)
