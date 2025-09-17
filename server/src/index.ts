import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';
import { z } from 'zod';

// Import schemas
import { 
  createTeamInputSchema,
  updateTeamInputSchema,
  createPlayerInputSchema,
  updatePlayerInputSchema,
  addPlayerToRosterInputSchema,
  removePlayerFromRosterInputSchema
} from './schema';

// Import handlers
import { createTeam } from './handlers/create_team';
import { getTeams } from './handlers/get_teams';
import { getTeamWithRoster } from './handlers/get_team_with_roster';
import { updateTeam } from './handlers/update_team';
import { createPlayer } from './handlers/create_player';
import { getPlayers } from './handlers/get_players';
import { getPlayersWithTeams } from './handlers/get_players_with_teams';
import { updatePlayer } from './handlers/update_player';
import { addPlayerToRoster } from './handlers/add_player_to_roster';
import { removePlayerFromRoster } from './handlers/remove_player_from_roster';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  // Health check
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Team management routes
  createTeam: publicProcedure
    .input(createTeamInputSchema)
    .mutation(({ input }) => createTeam(input)),

  getTeams: publicProcedure
    .query(() => getTeams()),

  getTeamWithRoster: publicProcedure
    .input(z.object({ teamId: z.number() }))
    .query(({ input }) => getTeamWithRoster(input.teamId)),

  updateTeam: publicProcedure
    .input(updateTeamInputSchema)
    .mutation(({ input }) => updateTeam(input)),

  // Player management routes
  createPlayer: publicProcedure
    .input(createPlayerInputSchema)
    .mutation(({ input }) => createPlayer(input)),

  getPlayers: publicProcedure
    .query(() => getPlayers()),

  getPlayersWithTeams: publicProcedure
    .query(() => getPlayersWithTeams()),

  updatePlayer: publicProcedure
    .input(updatePlayerInputSchema)
    .mutation(({ input }) => updatePlayer(input)),

  // Roster management routes
  addPlayerToRoster: publicProcedure
    .input(addPlayerToRosterInputSchema)
    .mutation(({ input }) => addPlayerToRoster(input)),

  removePlayerFromRoster: publicProcedure
    .input(removePlayerFromRosterInputSchema)
    .mutation(({ input }) => removePlayerFromRoster(input)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`TRPC server listening at port: ${port}`);
}

start();