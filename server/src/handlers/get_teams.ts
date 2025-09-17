import { db } from '../db';
import { teamsTable } from '../db/schema';
import { type Team } from '../schema';

export const getTeams = async (): Promise<Team[]> => {
  try {
    // Fetch all teams from the database
    const results = await db.select()
      .from(teamsTable)
      .execute();

    // Return the results - no numeric conversions needed for this table
    return results;
  } catch (error) {
    console.error('Get teams failed:', error);
    throw error;
  }
};