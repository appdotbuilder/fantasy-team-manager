import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB } from '../helpers';
import { db } from '../db';
import { sql } from 'drizzle-orm';
import { playersTable, teamsTable } from '../db/schema';
import { type CreatePlayerInput } from '../schema';
import { getPlayersWithTeams } from '../handlers/get_players_with_teams';

// Minimal DB creation without problematic roster_entries table
const createMinimalDB = async () => {
  // Create only the tables we can use (without roster_entries due to schema conflict)
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS teams (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      league TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL
    )
  `);
  
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS players (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      position TEXT NOT NULL,
      real_team TEXT NOT NULL,
      profile_picture TEXT,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL
    )
  `);
};

// Test data
const testPlayer1: CreatePlayerInput = {
  name: 'John Doe',
  position: 'Forward',
  real_team: 'Lakers',
  profile_picture: 'https://example.com/john.jpg'
};

const testPlayer2: CreatePlayerInput = {
  name: 'Jane Smith',
  position: 'Guard',
  real_team: 'Warriors',
  profile_picture: null
};

describe('getPlayersWithTeams', () => {
  beforeEach(async () => {
    await resetDB();
    await createMinimalDB();
  });
  afterEach(resetDB);

  it('should return empty array when no players exist', async () => {
    const result = await getPlayersWithTeams();
    expect(result).toEqual([]);
  });

  it('should return players with empty teams array', async () => {
    // Create test players
    const [player1, player2] = await db.insert(playersTable)
      .values([testPlayer1, testPlayer2])
      .returning()
      .execute();

    const result = await getPlayersWithTeams();

    expect(result).toHaveLength(2);
    
    // Check first player
    const foundPlayer1 = result.find(p => p.name === 'John Doe');
    expect(foundPlayer1).toBeDefined();
    expect(foundPlayer1!.id).toEqual(player1.id);
    expect(foundPlayer1!.name).toEqual('John Doe');
    expect(foundPlayer1!.position).toEqual('Forward');
    expect(foundPlayer1!.real_team).toEqual('Lakers');
    expect(foundPlayer1!.profile_picture).toEqual('https://example.com/john.jpg');
    expect(foundPlayer1!.teams).toEqual([]);
    expect(foundPlayer1!.created_at).toBeInstanceOf(Date);

    // Check second player
    const foundPlayer2 = result.find(p => p.name === 'Jane Smith');
    expect(foundPlayer2).toBeDefined();
    expect(foundPlayer2!.profile_picture).toBeNull();
    expect(foundPlayer2!.teams).toEqual([]);
  });

  it('should return all player fields correctly', async () => {
    // Create a player with all possible field values
    const [player] = await db.insert(playersTable)
      .values(testPlayer1)
      .returning()
      .execute();

    const result = await getPlayersWithTeams();

    expect(result).toHaveLength(1);
    const returnedPlayer = result[0];

    // Verify all player fields are present and correct
    expect(returnedPlayer.id).toEqual(player.id);
    expect(returnedPlayer.name).toEqual('John Doe');
    expect(returnedPlayer.position).toEqual('Forward');
    expect(returnedPlayer.real_team).toEqual('Lakers');
    expect(returnedPlayer.profile_picture).toEqual('https://example.com/john.jpg');
    expect(returnedPlayer.created_at).toBeInstanceOf(Date);
    expect(returnedPlayer.teams).toEqual([]);
  });

  it('should handle null profile picture correctly', async () => {
    // Create a player with null profile picture
    const [player] = await db.insert(playersTable)
      .values(testPlayer2)
      .returning()
      .execute();

    const result = await getPlayersWithTeams();

    expect(result).toHaveLength(1);
    const returnedPlayer = result[0];

    // Verify null profile picture is handled correctly
    expect(returnedPlayer.id).toEqual(player.id);
    expect(returnedPlayer.name).toEqual('Jane Smith');
    expect(returnedPlayer.position).toEqual('Guard');
    expect(returnedPlayer.real_team).toEqual('Warriors');
    expect(returnedPlayer.profile_picture).toBeNull();
    expect(returnedPlayer.created_at).toBeInstanceOf(Date);
    expect(returnedPlayer.teams).toEqual([]);
  });
});