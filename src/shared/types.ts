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

export type NormalizedMediaType =
  | 'photo'
  | 'video'
  | 'animation'
  | 'video-note'
  | 'document'
  | 'audio'
  | 'voice'
  | 'sticker'
  | 'link-preview'
  | 'unknown'

export interface NormalizedMedia {
  messageId: number
  type: NormalizedMediaType

  fileId: string | null
  uniqueFileId: string | null

  fileName: string | null
  mimeType: string | null

  width: number | null
  height: number | null
  duration: number | null
  size: number | null

  url: string | null
}

export interface SummarizeResult {
  file_name: string
  title: string
  summary: string
  tags: string[]
}
