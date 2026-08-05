import type { ParsedTelegramPost, NormalizedMediaType } from '../shared/types.js'
import type { Message, MessageMedia } from '@mtcute/node'

type RawMessage = Record<string, any>

function detectMediaType(media: NonNullable<MessageMedia>): NormalizedMediaType {
  switch (media.type) {
    case 'photo':
      return 'photo'

    case 'video':
      if (media.isRound) {
        return 'video-note'
      }

      if (media.isAnimation) {
        return 'animation'
      }

      return 'video'

    case 'document':
      return 'document'

    case 'audio':
      return 'audio'

    case 'voice':
      return 'voice'

    case 'sticker':
      return 'sticker'

    case 'webpage':
      return 'link-preview'

    default:
      return 'unknown'
  }
}

export function normalizeMessageGroup(messages: RawMessage[]): ParsedTelegramPost {
  if (messages.length === 0) {
    throw new Error('Нельзя обработать пустую группу сообщений')
  }

  const sorted = [...messages].sort((a, b) => a.id - b.id)

  // В альбоме подпись обычно находится только у одного сообщения.
  const textMessage = sorted.find((message) => message.text?.trim()) ?? sorted[0]

  const chat = textMessage.chat

  const entities = (textMessage.entities ?? []).map((entity: any) => ({
    offset: entity.offset,
    length: entity.length,
    kind: entity.kind,
    url: entity.params?.url,
  }))

  const media = sorted
    .filter((message) => message.media)
    .map((message) => ({
      messageId: message.id,
      type: detectMediaType(message.media),
      fileId: message.media.fileId ?? null,
      uniqueFileId: message.media.uniqueFileId ?? null,
      width: message.media.width ?? null,
      height: message.media.height ?? null,
      size: message.media.fileSize ?? null,
    }))

  return {
    channelId: chat.id,
    channelUsername: chat.username ?? null,
    channelTitle: chat.title,

    // Для альбома используем ID сообщения, содержащего подпись.
    messageId: textMessage.id,
    groupedId: textMessage.groupedId != null ? String(textMessage.groupedId) : null,
    messageIds: sorted.map((message) => message.id),

    publishedAt: textMessage.date,
    editedAt: textMessage.editDate ?? null,

    sourceUrl: chat.username ? `https://t.me/${chat.username}/${textMessage.id}` : null,

    text: textMessage.text ?? '',
    entities,

    views: Math.max(...sorted.map((message) => message.views ?? 0)),
    forwards: Math.max(...sorted.map((message) => message.forwards ?? 0)),
    commentsCount: textMessage.replies?.count ?? 0,

    media,
  }
}
