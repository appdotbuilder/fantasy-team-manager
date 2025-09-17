import { z } from 'zod';

// Team schema
export const teamSchema = z.object({
  id: z.number(),
  name: z.string(),
  league: z.string(),
  created_at: z.coerce.date()
});

export type Team = z.infer<typeof teamSchema>;

// Input schema for creating teams
export const createTeamInputSchema = z.object({
  name: z.string().min(1, 'Team name is required'),
  league: z.string().min(1, 'League is required')
});

export type CreateTeamInput = z.infer<typeof createTeamInputSchema>;

// Input schema for updating teams
export const updateTeamInputSchema = z.object({
  id: z.number(),
  name: z.string().min(1).optional(),
  league: z.string().min(1).optional()
});

export type UpdateTeamInput = z.infer<typeof updateTeamInputSchema>;

// Player schema
export const playerSchema = z.object({
  id: z.number(),
  name: z.string(),
  position: z.string(),
  real_team: z.string(),
  profile_picture: z.string().nullable(),
  created_at: z.coerce.date()
});

export type Player = z.infer<typeof playerSchema>;

// Input schema for creating players
export const createPlayerInputSchema = z.object({
  name: z.string().min(1, 'Player name is required'),
  position: z.string().min(1, 'Position is required'),
  real_team: z.string().min(1, 'Real team is required'),
  profile_picture: z.string().url('Must be a valid URL').nullable()
});

export type CreatePlayerInput = z.infer<typeof createPlayerInputSchema>;

// Input schema for updating players
export const updatePlayerInputSchema = z.object({
  id: z.number(),
  name: z.string().min(1).optional(),
  position: z.string().min(1).optional(),
  real_team: z.string().min(1).optional(),
  profile_picture: z.string().url('Must be a valid URL').nullable().optional()
});

export type UpdatePlayerInput = z.infer<typeof updatePlayerInputSchema>;

// Roster entry schema (for many-to-many relationship)
export const rosterEntrySchema = z.object({
  id: z.number(),
  team_id: z.number(),
  player_id: z.number(),
  added_at: z.coerce.date()
});

export type RosterEntry = z.infer<typeof rosterEntrySchema>;

// Input schema for roster management
export const addPlayerToRosterInputSchema = z.object({
  team_id: z.number(),
  player_id: z.number()
});

export type AddPlayerToRosterInput = z.infer<typeof addPlayerToRosterInputSchema>;

export const removePlayerFromRosterInputSchema = z.object({
  team_id: z.number(),
  player_id: z.number()
});

export type RemovePlayerFromRosterInput = z.infer<typeof removePlayerFromRosterInputSchema>;

// Extended schemas with relations for responses
export const teamWithRosterSchema = teamSchema.extend({
  roster: z.array(playerSchema)
});

export type TeamWithRoster = z.infer<typeof teamWithRosterSchema>;

export const playerWithTeamsSchema = playerSchema.extend({
  teams: z.array(teamSchema)
});

export type PlayerWithTeams = z.infer<typeof playerWithTeamsSchema>;