type RawMessage = Record<string, any>

export function groupTelegramMessages(messages: RawMessage[]) {
  const groups = new Map<string, RawMessage[]>()

  for (const message of messages) {
    const key = message.groupedId ? `album:${message.groupedId}` : `message:${message.id}`

    const group = groups.get(key) ?? []
    group.push(message)
    groups.set(key, group)
  }

  return [...groups.values()].map((group) => group.sort((a, b) => a.id - b.id))
}
