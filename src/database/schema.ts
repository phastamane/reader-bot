import { sqliteTable, text, integer, unique } from 'drizzle-orm/sqlite-core'
import { relations } from 'drizzle-orm'

// 1. Таблица каналов
export const channels = sqliteTable('channels', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  channelId: integer('channel_id').notNull().unique(),
  username: text('username'),
  title: text('title'),
})

// 2. Таблица постов
export const posts = sqliteTable(
  'posts',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    channelId: integer('channel_id')
      .notNull()
      .references(() => channels.id),
    messageId: integer('message_id').notNull(),
    groupedId: text('grouped_id'),
    publishedAt: text('published_at').notNull(), // SQLite хранит как текст
    editedAt: text('edited_at'),
    sourceUrl: text('source_url').notNull(),
    text: text('text'),
    views: integer('views'),
    forwards: integer('forwards'),
    commentsCount: integer('comments_count'),
    createdAt: text('created_at').default('CURRENT_TIMESTAMP'),
    mdFilePath: text('md_file_path'),
  },
  (table) => ({
    // Защита от дубликатов: один канал + один message_id = уникально
    uniquePost: unique().on(table.channelId, table.messageId),
  }),
)

// 3. Таблица медиа
export const media = sqliteTable('media', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  postId: integer('post_id')
    .notNull()
    .references(() => posts.id, { onDelete: 'cascade' }),
  messageId: integer('message_id'),
  type: text('type').notNull(), // 'photo', 'video', 'link-preview'
  fileId: text('file_id'),
  uniqueFileId: text('unique_file_id'),
  width: integer('width'),
  height: integer('height'),
  size: integer('size'),
})

// 4. Таблица сущностей (entities)
export const entities = sqliteTable('entities', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  postId: integer('post_id')
    .notNull()
    .references(() => posts.id, { onDelete: 'cascade' }),
  offset: integer('offset').notNull(),
  length: integer('length').notNull(),
  kind: text('kind').notNull(), // 'bold', 'url', 'text_link'
  url: text('url'),
})

// 🔗 Описываем связи для TypeScript (опционально)
export const postsRelations = relations(posts, ({ one, many }) => ({
  channel: one(channels, {
    fields: [posts.channelId],
    references: [channels.id],
  }),
  mediaItems: many(media),
  entitiesItems: many(entities),
}))

export const channelsRelations = relations(channels, ({ many }) => ({
  posts: many(posts),
}))

export const mediaRelations = relations(media, ({ one }) => ({
  post: one(posts, {
    fields: [media.postId],
    references: [posts.id],
  }),
}))

export const entitiesRelations = relations(entities, ({ one }) => ({
  post: one(posts, {
    fields: [entities.postId],
    references: [posts.id],
  }),
}))
