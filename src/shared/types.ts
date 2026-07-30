export type ParsedTelegramPost = {
  channelId: number
  channelUsername: string | null
  channelTitle: string

  messageId: number
  groupedId: string | null
  messageIds: number[]

  publishedAt: string
  editedAt: string | null
  sourceUrl: string | null

  text: string
  entities: Array<{
    offset: number
    length: number
    kind: string
    url?: string
  }>

  views: number
  forwards: number
  commentsCount: number

  media: Array<{
    messageId: number
    type: string
    fileId: string | null
    uniqueFileId: string | null
    width: number | null
    height: number | null
    size: number | null
  }>
}
