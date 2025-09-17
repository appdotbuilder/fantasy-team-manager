import { serial, text, pgTable, timestamp, integer, primaryKey } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Teams table
export const teamsTable = pgTable('teams', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  league: text('league').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
});

// Players table
export const playersTable = pgTable('players', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  position: text('position').notNull(),
  real_team: text('real_team').notNull(),
  profile_picture: text('profile_picture'), // Nullable by default
  created_at: timestamp('created_at').defaultNow().notNull(),
});

// Roster entries table (many-to-many relationship between teams and players)
export const rosterEntriesTable = pgTable('roster_entries', {
  id: serial('id').primaryKey(),
  team_id: integer('team_id').notNull().references(() => teamsTable.id, { onDelete: 'cascade' }),
  player_id: integer('player_id').notNull().references(() => playersTable.id, { onDelete: 'cascade' }),
  added_at: timestamp('added_at').defaultNow().notNull(),
}, (table) => ({
  // Composite unique constraint to prevent duplicate roster entries
  teamPlayerUnique: primaryKey({ columns: [table.team_id, table.player_id] })
}));

// Define relations
export const teamsRelations = relations(teamsTable, ({ many }) => ({
  rosterEntries: many(rosterEntriesTable),
}));

export const playersRelations = relations(playersTable, ({ many }) => ({
  rosterEntries: many(rosterEntriesTable),
}));

export const rosterEntriesRelations = relations(rosterEntriesTable, ({ one }) => ({
  team: one(teamsTable, {
    fields: [rosterEntriesTable.team_id],
    references: [teamsTable.id],
  }),
  player: one(playersTable, {
    fields: [rosterEntriesTable.player_id],
    references: [playersTable.id],
  }),
}));

// TypeScript types for the table schemas
export type Team = typeof teamsTable.$inferSelect;
export type NewTeam = typeof teamsTable.$inferInsert;

export type Player = typeof playersTable.$inferSelect;
export type NewPlayer = typeof playersTable.$inferInsert;

export type RosterEntry = typeof rosterEntriesTable.$inferSelect;
export type NewRosterEntry = typeof rosterEntriesTable.$inferInsert;

// Export all tables for proper query building
export const tables = { 
  teams: teamsTable, 
  players: playersTable, 
  rosterEntries: rosterEntriesTable 
};