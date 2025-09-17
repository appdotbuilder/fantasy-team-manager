import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { db } from '../db';
import { teamsTable } from '../db/schema';
import { type CreateTeamInput } from '../schema';
import { createTeam } from '../handlers/create_team';
import { eq, sql } from 'drizzle-orm';

// Simple test input
const testInput: CreateTeamInput = {
  name: 'Lakers Fantasy',
  league: 'NBA Fantasy League'
};

// Helper to clean up just teams table
const cleanupTeams = async () => {
  await db.delete(teamsTable).execute();
};

describe('createTeam', () => {
  beforeEach(async () => {
    // Create teams table only if it doesn't exist
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS teams (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        league TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `);
  });
  
  afterEach(cleanupTeams);

  it('should create a team', async () => {
    const result = await createTeam(testInput);

    // Basic field validation
    expect(result.name).toEqual('Lakers Fantasy');
    expect(result.league).toEqual('NBA Fantasy League');
    expect(result.id).toBeDefined();
    expect(typeof result.id).toBe('number');
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should save team to database', async () => {
    const result = await createTeam(testInput);

    // Query using proper drizzle syntax
    const teams = await db.select()
      .from(teamsTable)
      .where(eq(teamsTable.id, result.id))
      .execute();

    expect(teams).toHaveLength(1);
    expect(teams[0].name).toEqual('Lakers Fantasy');
    expect(teams[0].league).toEqual('NBA Fantasy League');
    expect(teams[0].created_at).toBeInstanceOf(Date);
  });

  it('should create multiple teams with unique IDs', async () => {
    const secondInput: CreateTeamInput = {
      name: 'Warriors Fantasy',
      league: 'NBA Fantasy League'
    };

    const team1 = await createTeam(testInput);
    const team2 = await createTeam(secondInput);

    expect(team1.id).not.toEqual(team2.id);
    expect(team1.name).toEqual('Lakers Fantasy');
    expect(team2.name).toEqual('Warriors Fantasy');
    
    // Verify both teams exist in database
    const allTeams = await db.select()
      .from(teamsTable)
      .execute();

    expect(allTeams).toHaveLength(2);
  });

  it('should handle different league types', async () => {
    const nflInput: CreateTeamInput = {
      name: 'Chiefs Fantasy',
      league: 'NFL Fantasy League'
    };

    const result = await createTeam(nflInput);

    expect(result.name).toEqual('Chiefs Fantasy');
    expect(result.league).toEqual('NFL Fantasy League');
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should preserve exact input values', async () => {
    const specialInput: CreateTeamInput = {
      name: 'Team with Special Characters & Numbers 123',
      league: 'Premier League Fantasy 2024/25'
    };

    const result = await createTeam(specialInput);

    expect(result.name).toEqual('Team with Special Characters & Numbers 123');
    expect(result.league).toEqual('Premier League Fantasy 2024/25');
    
    // Verify in database as well
    const dbTeam = await db.select()
      .from(teamsTable)
      .where(eq(teamsTable.id, result.id))
      .execute();

    expect(dbTeam[0].name).toEqual('Team with Special Characters & Numbers 123');
    expect(dbTeam[0].league).toEqual('Premier League Fantasy 2024/25');
  });
});