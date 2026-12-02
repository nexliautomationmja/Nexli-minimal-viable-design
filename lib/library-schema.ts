import { index, integer, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { leads } from './leads-schema';

// The educational library's activity tables (Marcel, 2026-12-01). Created by
// scripts/create-library-tables.sql (with the CHECKs and unique indexes this
// file doesn't spell out), written by lib/library-tracking.ts, and mirrored
// read-only in nexli-portal's src/db/external-schema.ts. Change all three
// together.

export const libraryProgress = pgTable('library_progress', {
  leadId: uuid('lead_id')
    .primaryKey()
    .references(() => leads.id, { onDelete: 'cascade' }),
  /** Call-prep %, 0–100. */
  progress: integer('progress').notNull(),
  answered: integer('answered').notNull(),
  total: integer('total').notNull(),
  /** Questions still open: [{ id, title }]. */
  openQuestions: jsonb('open_questions').notNull().$type<{ id: string; title: string }[]>(),
  /** Ids of posts counted as watched or read. */
  seenPosts: jsonb('seen_posts').notNull().$type<string[]>(),
  angle: text('angle'),
  firstOpenedAt: timestamp('first_opened_at', { withTimezone: true }).notNull(),
  lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export type LibraryEventType = 'opened' | 'video_seen' | 'question_answered' | 'ready' | 'click';

export const libraryEvents = pgTable(
  'library_events',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    leadId: uuid('lead_id')
      .notNull()
      .references(() => leads.id, { onDelete: 'cascade' }),
    type: text('type').notNull().$type<LibraryEventType>(),
    /** The post id, question id or link. */
    ref: text('ref'),
    /** Readable: the post's first line, the question, or the link's text. */
    label: text('label'),
    /** The post's topic id; the price topic is 'price'. */
    topic: text('topic'),
    /** Call-prep % at that moment. */
    value: integer('value'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('library_events_lead_created_idx').on(table.leadId, table.createdAt),
    index('library_events_created_idx').on(table.createdAt),
  ],
);
