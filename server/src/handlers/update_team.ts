import { db } from '../db';
import { teamsTable } from '../db/schema';
import { type UpdateTeamInput, type Team } from '../schema';
import { eq } from 'drizzle-orm';

export const updateTeam = async (input: UpdateTeamInput): Promise<Team | null> => {
  try {
    // Build update object only with provided fields
    const updateData: Partial<{ name: string; league: string }> = {};
    
    if (input.name !== undefined) {
      updateData.name = input.name;
    }
    
    if (input.league !== undefined) {
      updateData.league = input.league;
    }

    // If no fields to update, return null
    if (Object.keys(updateData).length === 0) {
      return null;
    }

    // Update the team record
    const result = await db.update(teamsTable)
      .set(updateData)
      .where(eq(teamsTable.id, input.id))
      .returning()
      .execute();

    // Return updated team or null if not found
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('Team update failed:', error);
    throw error;
  }
};