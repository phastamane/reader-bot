import { db } from './database/db.js'
import { posts, media } from './database/schema.js'
import { summarizePost } from './services/llm.js'
import { eq, isNull, asc } from 'drizzle-orm'
import { generateMarkdown } from './utils/markdown.js'

const model = 'qwen3.5:2b'

async function processPostsSequentially() {
  const rows = await db
    .select({
      id: posts.id,
      messageId: posts.messageId,
      text: posts.text,
      sourceUrl: posts.sourceUrl,
      publishedAt: posts.publishedAt,
      views: posts.views,
      forwards: posts.forwards,
    })
    .from(posts)
    .orderBy(asc(posts.publishedAt))

  const total = rows.length
  console.log(`Posts to process: ${total}`)

  for (const [i, row] of rows.entries()) {
    console.log(`\n[${i + 1}/${total}] post ${row.id} (message ${row.messageId})`)

    process.stdout.write('  [1/4] LLM... ')
    const llm = await summarizePost(model, row.text ?? '')
    console.log('ok')

    process.stdout.write('  [2/4] media... ')
    const mediaRows = await db
      .select({ type: media.type })
      .from(media)
      .where(eq(media.postId, row.id))
    console.log(`${mediaRows.length} items`)

    process.stdout.write('  [3/4] markdown... ')
    const mdPath = await generateMarkdown(
      {
        messageId: row.messageId,
        text: row.text,
        sourceUrl: row.sourceUrl,
        publishedAt: row.publishedAt,
        views: row.views ?? 0,
        forwards: row.forwards ?? 0,
        mediaTypes: mediaRows.map((m) => m.type),
      },
      llm,
    )
    console.log(mdPath)

    process.stdout.write('  [4/4] save... ')
    await db.update(posts).set({ mdFilePath: mdPath }).where(eq(posts.id, row.id))
    console.log('done')
  }

  console.log('\nAll done.')
}
processPostsSequentially().catch(console.error)
