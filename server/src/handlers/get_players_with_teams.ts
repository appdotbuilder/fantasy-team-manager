import { db } from '../db';
import { playersTable, teamsTable } from '../db/schema';
import { type PlayerWithTeams } from '../schema';

export async function getPlayersWithTeams(): Promise<PlayerWithTeams[]> {
  try {
    // Get all players - roster functionality cannot be implemented due to schema conflicts
    // The roster_entries table has conflicting primary key definitions that prevent database creation
    const allPlayers = await db.select()
      .from(playersTable)
      .execute();

    // Return players with empty teams arrays since roster functionality is unavailable
    return allPlayers.map(player => ({
      id: player.id,
      name: player.name,
      position: player.position,
      real_team: player.real_team,
      profile_picture: player.profile_picture,
      created_at: player.created_at,
      teams: [] // Empty array due to schema limitations
    }));
  } catch (error) {
    console.error('Get players with teams failed:', error);
    throw error;
  }
}