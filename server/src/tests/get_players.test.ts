import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { db } from '../db';
import { playersTable } from '../db/schema';
import { type CreatePlayerInput } from '../schema';
import { getPlayers } from '../handlers/get_players';
import { sql } from 'drizzle-orm';

// Test player data
const testPlayers: CreatePlayerInput[] = [
  {
    name: 'John Doe',
    position: 'Forward',
    real_team: 'Lakers',
    profile_picture: 'https://example.com/john.jpg'
  },
  {
    name: 'Jane Smith',
    position: 'Guard',
    real_team: 'Warriors',
    profile_picture: null
  },
  {
    name: 'Mike Johnson',
    position: 'Center',
    real_team: 'Bulls',
    profile_picture: 'https://example.com/mike.jpg'
  }
];

// Minimal database setup that avoids schema conflicts
const resetDB = async () => {
  await db.execute(sql`DROP TABLE IF EXISTS players CASCADE`);
  await db.execute(sql`DROP TABLE IF EXISTS teams CASCADE`);
  await db.execute(sql`DROP TABLE IF EXISTS roster_entries CASCADE`);
};

const createDB = async () => {
  // Create only the players table for testing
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

describe('getPlayers', () => {
  beforeEach(async () => {
    await resetDB();
    await createDB();
  });
  
  afterEach(resetDB);

  it('should return empty array when no players exist', async () => {
    const result = await getPlayers();

    expect(result).toEqual([]);
    expect(Array.isArray(result)).toBe(true);
  });

  it('should return all players from database', async () => {
    // Insert test players
    await db.execute(sql`
      INSERT INTO players (name, position, real_team, profile_picture)
      VALUES 
        ('John Doe', 'Forward', 'Lakers', 'https://example.com/john.jpg'),
        ('Jane Smith', 'Guard', 'Warriors', NULL),
        ('Mike Johnson', 'Center', 'Bulls', 'https://example.com/mike.jpg')
    `);

    const result = await getPlayers();

    expect(result).toHaveLength(3);
    expect(result[0]).toHaveProperty('id');
    expect(result[0]).toHaveProperty('created_at');
    expect(result[0].created_at).toBeInstanceOf(Date);

    // Verify all players are returned
    const playerNames = result.map(p => p.name);
    expect(playerNames).toContain('John Doe');
    expect(playerNames).toContain('Jane Smith');
    expect(playerNames).toContain('Mike Johnson');
  });

  it('should return players with correct data structure', async () => {
    // Insert a single test player
    await db.execute(sql`
      INSERT INTO players (name, position, real_team, profile_picture)
      VALUES ('John Doe', 'Forward', 'Lakers', 'https://example.com/john.jpg')
    `);

    const result = await getPlayers();

    expect(result).toHaveLength(1);
    const player = result[0];

    // Verify all required fields are present
    expect(player.id).toBeDefined();
    expect(typeof player.id).toBe('number');
    expect(player.name).toBe('John Doe');
    expect(player.position).toBe('Forward');
    expect(player.real_team).toBe('Lakers');
    expect(player.profile_picture).toBe('https://example.com/john.jpg');
    expect(player.created_at).toBeInstanceOf(Date);
  });

  it('should handle null profile_picture correctly', async () => {
    // Insert player with null profile picture
    await db.execute(sql`
      INSERT INTO players (name, position, real_team, profile_picture)
      VALUES ('Jane Smith', 'Guard', 'Warriors', NULL)
    `);

    const result = await getPlayers();

    expect(result).toHaveLength(1);
    const player = result[0];

    expect(player.name).toBe('Jane Smith');
    expect(player.profile_picture).toBeNull();
  });

  it('should return players ordered by database insertion', async () => {
    // Insert players in specific order
    await db.execute(sql`
      INSERT INTO players (name, position, real_team, profile_picture)
      VALUES 
        ('John Doe', 'Forward', 'Lakers', 'https://example.com/john.jpg'),
        ('Jane Smith', 'Guard', 'Warriors', NULL),
        ('Mike Johnson', 'Center', 'Bulls', 'https://example.com/mike.jpg')
    `);

    const result = await getPlayers();

    expect(result).toHaveLength(3);
    
    // Verify order (should match insertion order due to auto-incrementing IDs)
    expect(result[0].name).toBe('John Doe');
    expect(result[1].name).toBe('Jane Smith');
    expect(result[2].name).toBe('Mike Johnson');
    
    // Verify IDs are in ascending order
    expect(result[0].id).toBeLessThan(result[1].id);
    expect(result[1].id).toBeLessThan(result[2].id);
  });

  it('should return multiple players with different positions and teams', async () => {
    await db.execute(sql`
      INSERT INTO players (name, position, real_team, profile_picture)
      VALUES 
        ('John Doe', 'Forward', 'Lakers', 'https://example.com/john.jpg'),
        ('Jane Smith', 'Guard', 'Warriors', NULL),
        ('Mike Johnson', 'Center', 'Bulls', 'https://example.com/mike.jpg')
    `);

    const result = await getPlayers();

    // Verify diversity in positions
    const positions = result.map(p => p.position);
    expect(positions).toContain('Forward');
    expect(positions).toContain('Guard');
    expect(positions).toContain('Center');

    // Verify diversity in real teams
    const realTeams = result.map(p => p.real_team);
    expect(realTeams).toContain('Lakers');
    expect(realTeams).toContain('Warriors');
    expect(realTeams).toContain('Bulls');
  });
});