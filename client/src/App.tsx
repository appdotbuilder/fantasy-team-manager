import { useState, useEffect, useCallback } from 'react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { trpc } from '@/utils/trpc';
import { TeamManagement } from '@/components/TeamManagement';
import { PlayerManagement } from '@/components/PlayerManagement';
import { RosterManagement } from '@/components/RosterManagement';
// Using type-only imports for better TypeScript compliance
import type { Team, Player } from '../../server/src/schema';

function App() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load initial data
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [teamsResult, playersResult] = await Promise.all([
        trpc.getTeams.query(),
        trpc.getPlayers.query()
      ]);
      setTeams(teamsResult);
      setPlayers(playersResult);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleTeamCreated = (newTeam: Team) => {
    setTeams((prev: Team[]) => [...prev, newTeam]);
  };

  const handlePlayerCreated = (newPlayer: Player) => {
    setPlayers((prev: Player[]) => [...prev, newPlayer]);
  };

  const handleTeamSelected = (team: Team) => {
    setSelectedTeam(team);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-2xl font-bold mb-2">🏈</div>
          <p className="text-lg">Loading Fantasy Football Manager...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="container mx-auto p-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🏈 Fantasy Football Manager
          </h1>
          <p className="text-lg text-gray-600">
            Manage your fantasy teams and build winning rosters
          </p>
        </div>

        <Tabs defaultValue="teams" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="teams" className="text-lg">
              🏆 Teams
            </TabsTrigger>
            <TabsTrigger value="players" className="text-lg">
              👥 Players
            </TabsTrigger>
            <TabsTrigger value="rosters" className="text-lg">
              📋 Rosters
            </TabsTrigger>
          </TabsList>

          <TabsContent value="teams">
            <TeamManagement 
              teams={teams}
              onTeamCreated={handleTeamCreated}
              onTeamSelected={handleTeamSelected}
            />
          </TabsContent>

          <TabsContent value="players">
            <PlayerManagement 
              players={players}
              onPlayerCreated={handlePlayerCreated}
            />
          </TabsContent>

          <TabsContent value="rosters">
            <RosterManagement 
              teams={teams}
              players={players}
              selectedTeam={selectedTeam}
              onTeamSelected={handleTeamSelected}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default App;