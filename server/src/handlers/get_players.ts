import { db } from '../db';
import { playersTable } from '../db/schema';
import { type Player } from '../schema';

export const getPlayers = async (): Promise<Player[]> => {
  try {
    const results = await db.select()
      .from(playersTable)
      .execute();

    return results;
  } catch (error) {
    console.error('Failed to fetch players:', error);
    throw error;
  }
};