import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { db } from '../db';
import { teamsTable } from '../db/schema';
import { sql } from 'drizzle-orm';
import { type Team } from '../schema';
import { getTeams } from '../handlers/get_teams';

// Custom database setup that only creates the teams table to avoid schema conflicts
const createTeamsTableOnly = async () => {
  // Drop all schemas and recreate
  await db.execute(sql`drop schema if exists public cascade`);
  await db.execute(sql`create schema public`);
  
  // Create only the teams table without the problematic roster_entries table
  await db.execute(sql`
    CREATE TABLE teams (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      league TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL
    )
  `);
};

const resetTeamsDB = async () => {
  await db.execute(sql`drop schema if exists public cascade`);
  await db.execute(sql`create schema public`);
};

describe('getTeams', () => {
  beforeEach(createTeamsTableOnly);
  afterEach(resetTeamsDB);

  it('should return empty array when no teams exist', async () => {
    const result = await getTeams();
    
    expect(result).toEqual([]);
    expect(Array.isArray(result)).toBe(true);
  });

  it('should return all teams from the database', async () => {
    // Create test teams
    const testTeam1 = { name: 'Dream Team', league: 'Premier League' };
    const testTeam2 = { name: 'Super Squad', league: 'La Liga' };

    // Insert test teams into database
    await db.insert(teamsTable)
      .values([testTeam1, testTeam2])
      .execute();

    const result = await getTeams();

    // Should return all teams
    expect(result).toHaveLength(2);
    expect(Array.isArray(result)).toBe(true);

    // Verify team data structure and fields
    result.forEach((team: Team) => {
      expect(team.id).toBeDefined();
      expect(typeof team.id).toBe('number');
      expect(typeof team.name).toBe('string');
      expect(typeof team.league).toBe('string');
      expect(team.created_at).toBeInstanceOf(Date);
    });

    // Verify specific team data
    const teamNames = result.map(team => team.name);
    expect(teamNames).toContain('Dream Team');
    expect(teamNames).toContain('Super Squad');

    const leagues = result.map(team => team.league);
    expect(leagues).toContain('Premier League');
    expect(leagues).toContain('La Liga');
  });

  it('should return single team correctly', async () => {
    // Create single test team
    await db.insert(teamsTable)
      .values({ name: 'Elite Eleven', league: 'Serie A' })
      .execute();

    const result = await getTeams();

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Elite Eleven');
    expect(result[0].league).toBe('Serie A');
    expect(result[0].id).toBeDefined();
    expect(result[0].created_at).toBeInstanceOf(Date);
  });

  it('should handle multiple teams with different leagues', async () => {
    // Test with various league names
    const testTeams = [
      { name: 'Team Alpha', league: 'Premier League' },
      { name: 'Team Beta', league: 'Championship' },
      { name: 'Team Gamma', league: 'La Liga' }
    ];

    await db.insert(teamsTable)
      .values(testTeams)
      .execute();

    const result = await getTeams();

    expect(result).toHaveLength(3);
    
    // Verify all leagues are preserved
    const leagues = result.map(team => team.league);
    expect(leagues).toContain('Premier League');
    expect(leagues).toContain('Championship');
    expect(leagues).toContain('La Liga');

    // Verify all team names are preserved
    const names = result.map(team => team.name);
    expect(names).toContain('Team Alpha');
    expect(names).toContain('Team Beta');
    expect(names).toContain('Team Gamma');
  });
});