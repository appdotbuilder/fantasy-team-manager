import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { trpc } from '@/utils/trpc';
import type { Team, Player, PlayerWithTeams } from '../../../server/src/schema';

interface RosterManagementProps {
  teams: Team[];
  players: Player[];
  selectedTeam: Team | null;
  onTeamSelected: (team: Team) => void;
}

export function RosterManagement({ teams, players, selectedTeam, onTeamSelected }: RosterManagementProps) {
  const [teamRoster, setTeamRoster] = useState<Player[]>([]);
  const [playersWithTeams, setPlayersWithTeams] = useState<PlayerWithTeams[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load team roster when selected team changes
  const loadTeamRoster = useCallback(async (teamId: number) => {
    setIsLoading(true);
    try {
      const teamWithRoster = await trpc.getTeamWithRoster.query({ teamId });
      if (teamWithRoster) {
        setTeamRoster(teamWithRoster.roster);
      }
    } catch (error) {
      console.error('Failed to load team roster:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load players with their team assignments
  const loadPlayersWithTeams = useCallback(async () => {
    try {
      const result = await trpc.getPlayersWithTeams.query();
      setPlayersWithTeams(result);
    } catch (error) {
      console.error('Failed to load players with teams:', error);
      // Fallback: use regular players without team info
      setPlayersWithTeams(players.map(p => ({ ...p, teams: [] })));
    }
  }, [players]);

  useEffect(() => {
    if (selectedTeam) {
      loadTeamRoster(selectedTeam.id);
    }
  }, [selectedTeam, loadTeamRoster]);

  useEffect(() => {
    loadPlayersWithTeams();
  }, [loadPlayersWithTeams]);

  const handleAddPlayerToRoster = async (playerId: number) => {
    if (!selectedTeam) return;
    
    setIsLoading(true);
    try {
      await trpc.addPlayerToRoster.mutate({
        team_id: selectedTeam.id,
        player_id: playerId
      });
      
      // Refresh data
      await Promise.all([
        loadTeamRoster(selectedTeam.id),
        loadPlayersWithTeams()
      ]);
    } catch (error) {
      console.error('Failed to add player to roster:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemovePlayerFromRoster = async (playerId: number) => {
    if (!selectedTeam) return;
    
    setIsLoading(true);
    try {
      await trpc.removePlayerFromRoster.mutate({
        team_id: selectedTeam.id,
        player_id: playerId
      });
      
      // Refresh data
      await Promise.all([
        loadTeamRoster(selectedTeam.id),
        loadPlayersWithTeams()
      ]);
    } catch (error) {
      console.error('Failed to remove player from roster:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPositionBadgeColor = (position: string) => {
    switch (position) {
      case 'QB': return 'bg-purple-100 text-purple-800';
      case 'RB': return 'bg-green-100 text-green-800';
      case 'WR': return 'bg-blue-100 text-blue-800';
      case 'TE': return 'bg-orange-100 text-orange-800';
      case 'K': return 'bg-yellow-100 text-yellow-800';
      case 'DEF': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const isPlayerOnSelectedTeam = (playerId: number) => {
    if (!selectedTeam) return false;
    const playerWithTeams = playersWithTeams.find(p => p.id === playerId);
    return playerWithTeams?.teams.some(t => t.id === selectedTeam.id) || false;
  };

  const getAvailablePlayers = () => {
    return playersWithTeams.filter(player => !isPlayerOnSelectedTeam(player.id));
  };

  return (
    <div className="space-y-6">
      {/* Team Selection */}
      <Card className="border-2 border-purple-200 bg-purple-50/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            📋 Roster Management
          </CardTitle>
          <CardDescription>
            Select a team to manage its roster and add/remove players
          </CardDescription>
        </CardHeader>
        <CardContent>
          {teams.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-gray-600">No teams available. Create a team first!</p>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium mb-2">Select Team to Manage</label>
              <Select 
                value={selectedTeam?.id.toString() || ''} 
                onValueChange={(value) => {
                  const team = teams.find(t => t.id === parseInt(value));
                  if (team) onTeamSelected(team);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose a fantasy team" />
                </SelectTrigger>
                <SelectContent>
                  {teams.map((team: Team) => (
                    <SelectItem key={team.id} value={team.id.toString()}>
                      {team.name} ({team.league})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedTeam && (
        <>
          {/* Current Roster */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                🏆 {selectedTeam.name} Roster ({teamRoster.length} players)
              </CardTitle>
              <CardDescription>
                Current players on {selectedTeam.name} in {selectedTeam.league}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-6">
                  <p className="text-gray-600">Loading roster...</p>
                </div>
              ) : teamRoster.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">🏈</div>
                  <h3 className="text-lg font-semibold mb-2">Empty Roster</h3>
                  <p className="text-gray-600">Add some players from the available players below.</p>
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {teamRoster.map((player: Player) => (
                    <div key={player.id} className="flex items-center justify-between p-3 border rounded-lg bg-white">
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={player.profile_picture || undefined} alt={player.name} />
                          <AvatarFallback className="bg-blue-100 text-blue-800 font-bold text-sm">
                            {player.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="font-semibold">{player.name}</h4>
                          <p className="text-sm text-gray-600">{player.real_team}</p>
                          <Badge className={`text-xs ${getPositionBadgeColor(player.position)}`}>
                            {player.position}
                          </Badge>
                        </div>
                      </div>
                      <Button 
                        variant="destructive" 
                        size="sm"
                        onClick={() => handleRemovePlayerFromRoster(player.id)}
                        disabled={isLoading}
                      >
                        ❌ Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Separator />

          {/* Available Players */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                ⭐ Available Players ({getAvailablePlayers().length})
              </CardTitle>
              <CardDescription>
                Players not currently on {selectedTeam.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {getAvailablePlayers().length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">🎉</div>
                  <h3 className="text-lg font-semibold mb-2">All Players Rostered!</h3>
                  <p className="text-gray-600">All available players are already on your roster.</p>
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {getAvailablePlayers().map((player: PlayerWithTeams) => (
                    <div key={player.id} className="flex items-center justify-between p-3 border rounded-lg bg-gray-50">
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={player.profile_picture || undefined} alt={player.name} />
                          <AvatarFallback className="bg-blue-100 text-blue-800 font-bold text-sm">
                            {player.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="font-semibold">{player.name}</h4>
                          <p className="text-sm text-gray-600">{player.real_team}</p>
                          <div className="flex gap-1 mt-1">
                            <Badge className={`text-xs ${getPositionBadgeColor(player.position)}`}>
                              {player.position}
                            </Badge>
                            {player.teams.length > 0 && (
                              <Badge variant="outline" className="text-xs">
                                On {player.teams.length} team{player.teams.length > 1 ? 's' : ''}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <Button 
                        variant="default" 
                        size="sm"
                        onClick={() => handleAddPlayerToRoster(player.id)}
                        disabled={isLoading}
                      >
                        ➕ Add
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {!selectedTeam && teams.length > 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-xl font-semibold mb-2">Select a Team</h3>
            <p className="text-gray-600">Choose a fantasy team above to manage its roster.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}