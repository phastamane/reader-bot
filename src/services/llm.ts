import ollama from 'ollama'
import type { SummarizeResult } from '../shared/types.js'

const SYSTEM_PROMPT = `Ты — ассистент для создания кратких описаний Telegram-постов.
  Проанализируй пост и создай:
  - Заголовок файла до 3-х слов
  - Заголовок (до 100 символов, отражает суть)
  - Краткое описание (2-3 предложения, ключевые мысли)
  - Теги (3-5 релевантных тегов, на русском)
  
  Верни ТОЛЬКО JSON без пояснений:
  {
    "file_name": "короткое-имя-файла",
    "title": "строка",
    "summary": "строка",
    "tags": ["тег1", "тег2"]
  }`

export async function summarizePost(model: string, text: string): Promise<SummarizeResult> {
  try {
    const response = await ollama.chat({
      model: model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: text.substring(0, 2500) },
      ],
      format: 'json',
      options: {
        temperature: 0.3,
        num_predict: 300,
        num_ctx: 2048,
      },
    })

    return JSON.parse(response.message.content)
  } catch (error) {
    console.log(error)
  }

  const firstLine = text.split('\n')[0]?.trim() || 'Без названия'
  return {
    file_name: 'no-summary',
    title: firstLine.substring(0, 100),
    summary: text.substring(0, 300) + '...',
    tags: ['без_тегов'],
  }
}
