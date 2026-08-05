import message from '../data/messages.json' with { type: 'json' }
import { channels, posts, media, entities } from './schema.js'
import { db } from './db.js'
import type { ParsedTelegramPost } from '../shared/types.js'

export async function savePostsToDatabase(parsedPosts: ParsedTelegramPost[]) {
  try {
    for (let post of parsedPosts) {
      let [channel] = await db
        .insert(channels)
        .values({
          channelId: post.channelId,
          username: post.channelUsername,
          title: post.channelTitle,
        })
        .onConflictDoUpdate({
          target: channels.channelId,
          set: {
            username: post.channelUsername,
            title: post.channelTitle,
          },
        })
        .returning()

      const [savedPost] = await db
        .insert(posts)
        .values({
          channelId: channel.id,
          messageId: post.messageId,
          groupedId: post.groupedId ? String(post.groupedId) : null,
          publishedAt: post.publishedAt.toString(),
          editedAt: post.editedAt?.toString() || null,
          sourceUrl: post.sourceUrl ?? '',
          text: post.text || null,
          views: post.views || null,
          forwards: post.forwards || null,
          commentsCount: post.commentsCount || null,
        })
        .onConflictDoUpdate({
          target: [posts.channelId, posts.messageId],
          set: {
            editedAt: post.editedAt?.toString() || null,
            text: post.text || null,
            views: post.views || null,
            forwards: post.forwards || null,
            commentsCount: post.commentsCount || null,
          },
        })
        .returning()

      if (post.media && post.media.length > 0) {
        for (const mediaItem of post.media) {
          await db
            .insert(media)
            .values({
              postId: savedPost.id,
              messageId: mediaItem.messageId || null,
              type: mediaItem.type,
              fileId: mediaItem.fileId || null,
              uniqueFileId: mediaItem.uniqueFileId || null,
              width: mediaItem.width || null,
              height: mediaItem.height || null,
              size: mediaItem.size || null,
            })
            .onConflictDoNothing()
        }
      }
    }
  } catch (error) {
    console.log(error)
  }
}
