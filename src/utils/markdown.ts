// src/services/markdown.ts
import fs from 'fs-extra'
import path from 'path'
import type { SummarizeResult } from '../shared/types.js'

interface PostData {
  messageId: number
  text: string | null
  sourceUrl: string
  publishedAt: string
  views: number
  forwards: number
  channelUsername?: string
  mediaTypes?: string[]
}

function getMediaEmoji(type: string): string {
  const emojis: Record<string, string> = {
    photo: '🖼',
    video: '🎬',
    animation: '🎞',
    document: '📄',
    audio: '🎵',
    voice: '🎤',
    sticker: '😊',
    'video-note': '⭕',
    'link-preview': '🔗',
  }
  return emojis[type] || '📎'
}

function safeFilename(name: string): string {
  return (
    name
      .replace(/[\/\\?%*:|"<>]/g, '-')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80) || 'post'
  )
}

export async function generateMarkdown(
  post: PostData,
  llmResult: SummarizeResult,
  outputDir: string = './output',
): Promise<string> {
  const date = new Date(post.publishedAt)
  const dateStr = date.toISOString().split('T')[0]
  const timeStr = date.toTimeString().split(' ')[0].substring(0, 5)

  const dir = path.join(outputDir)
  await fs.ensureDir(dir)

  const baseName = safeFilename(llmResult.file_name || llmResult.title)
  const filename = `${post.messageId}-${baseName}.md`
  const filepath = path.join(dir, filename)

  const tags = llmResult.tags.map((tag) => `\`#${tag}\``).join(' ')

  const content = `# ${llmResult.title}

> **Дата:** ${dateStr} в ${timeStr}  
> **Источник:** ${post.channelUsername ? '@' + post.channelUsername : 'Telegram-канал'}  
> **Оригинал:** [${post.sourceUrl}](${post.sourceUrl})  
> **Просмотры:** ${post.views} | **Репосты:** ${post.forwards}

${tags}

---

## 📝 Краткое содержание

${llmResult.summary}

---

## 📄 Полный текст поста

${post.text || '*Только медиа*'}

${
  post.mediaTypes?.length
    ? `
## 🖼 Медиа

${post.mediaTypes.map((type) => `- ${getMediaEmoji(type)} ${type}`).join('\n')}
`
    : ''
}

---
`

  await fs.writeFile(filepath, content, 'utf-8')
  console.log(`✅ Создан: ${filepath}`)

  return filepath
}
