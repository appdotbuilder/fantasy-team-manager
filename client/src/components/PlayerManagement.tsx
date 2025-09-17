import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { trpc } from '@/utils/trpc';
import type { Player, CreatePlayerInput } from '../../../server/src/schema';

interface PlayerManagementProps {
  players: Player[];
  onPlayerCreated: (player: Player) => void;
}

const NFL_POSITIONS = [
  { value: 'QB', label: 'Quarterback (QB)' },
  { value: 'RB', label: 'Running Back (RB)' },
  { value: 'WR', label: 'Wide Receiver (WR)' },
  { value: 'TE', label: 'Tight End (TE)' },
  { value: 'K', label: 'Kicker (K)' },
  { value: 'DEF', label: 'Defense (DEF)' }
];

const NFL_TEAMS = [
  'Arizona Cardinals', 'Atlanta Falcons', 'Baltimore Ravens', 'Buffalo Bills',
  'Carolina Panthers', 'Chicago Bears', 'Cincinnati Bengals', 'Cleveland Browns',
  'Dallas Cowboys', 'Denver Broncos', 'Detroit Lions', 'Green Bay Packers',
  'Houston Texans', 'Indianapolis Colts', 'Jacksonville Jaguars', 'Kansas City Chiefs',
  'Las Vegas Raiders', 'Los Angeles Chargers', 'Los Angeles Rams', 'Miami Dolphins',
  'Minnesota Vikings', 'New England Patriots', 'New Orleans Saints', 'New York Giants',
  'New York Jets', 'Philadelphia Eagles', 'Pittsburgh Steelers', 'San Francisco 49ers',
  'Seattle Seahawks', 'Tampa Bay Buccaneers', 'Tennessee Titans', 'Washington Commanders'
];

export function PlayerManagement({ players, onPlayerCreated }: PlayerManagementProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<CreatePlayerInput>({
    name: '',
    position: '',
    real_team: '',
    profile_picture: null
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const newPlayer = await trpc.createPlayer.mutate(formData);
      onPlayerCreated(newPlayer);
      setFormData({
        name: '',
        position: '',
        real_team: '',
        profile_picture: null
      });
    } catch (error) {
      console.error('Failed to create player:', error);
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

  return (
    <div className="space-y-6">
      <Card className="border-2 border-green-200 bg-green-50/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            ➕ Add New Player
          </CardTitle>
          <CardDescription>
            Add a new player to your global player database
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Player Name</label>
                <Input
                  placeholder="e.g., Patrick Mahomes, Derrick Henry"
                  value={formData.name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData((prev: CreatePlayerInput) => ({ ...prev, name: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Position</label>
                <Select 
                  value={formData.position || ''} 
                  onValueChange={(value) => 
                    setFormData((prev: CreatePlayerInput) => ({ ...prev, position: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select position" />
                  </SelectTrigger>
                  <SelectContent>
                    {NFL_POSITIONS.map((pos) => (
                      <SelectItem key={pos.value} value={pos.value}>
                        {pos.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">NFL Team</label>
                <Select 
                  value={formData.real_team || ''} 
                  onValueChange={(value) => 
                    setFormData((prev: CreatePlayerInput) => ({ ...prev, real_team: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select NFL team" />
                  </SelectTrigger>
                  <SelectContent>
                    {NFL_TEAMS.map((team) => (
                      <SelectItem key={team} value={team}>
                        {team}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Profile Picture URL (optional)</label>
                <Input
                  type="url"
                  placeholder="https://example.com/player-photo.jpg"
                  value={formData.profile_picture || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData((prev: CreatePlayerInput) => ({
                      ...prev,
                      profile_picture: e.target.value || null
                    }))
                  }
                />
              </div>
            </div>
            
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? '🔄 Adding Player...' : '⭐ Add Player'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          👥 All Players ({players.length})
        </h2>
        
        {players.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="text-6xl mb-4">⚡</div>
              <h3 className="text-xl font-semibold mb-2">No players yet!</h3>
              <p className="text-gray-600">Add some players to start building your rosters.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {players.map((player: Player) => (
              <Card key={player.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={player.profile_picture || undefined} alt={player.name} />
                      <AvatarFallback className="bg-blue-100 text-blue-800 font-bold">
                        {player.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg truncate">{player.name}</h3>
                      <p className="text-sm text-gray-600 truncate">{player.real_team}</p>
                      <div className="flex gap-2 mt-2">
                        <Badge className={getPositionBadgeColor(player.position)}>
                          {player.position}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}