import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { trpc } from '@/utils/trpc';
import type { Team, CreateTeamInput } from '../../../server/src/schema';

interface TeamManagementProps {
  teams: Team[];
  onTeamCreated: (team: Team) => void;
  onTeamSelected: (team: Team) => void;
}

export function TeamManagement({ teams, onTeamCreated, onTeamSelected }: TeamManagementProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<CreateTeamInput>({
    name: '',
    league: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const newTeam = await trpc.createTeam.mutate(formData);
      onTeamCreated(newTeam);
      setFormData({ name: '', league: '' });
    } catch (error) {
      console.error('Failed to create team:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-2 border-blue-200 bg-blue-50/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            ➕ Create New Fantasy Team
          </CardTitle>
          <CardDescription>
            Add a new fantasy team to your collection
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Team Name</label>
                <Input
                  placeholder="e.g., Thunder Bolts, Dynasty Warriors"
                  value={formData.name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData((prev: CreateTeamInput) => ({ ...prev, name: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">League</label>
                <Input
                  placeholder="e.g., NFL Fantasy, Office League"
                  value={formData.league}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData((prev: CreateTeamInput) => ({ ...prev, league: e.target.value }))
                  }
                  required
                />
              </div>
            </div>
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? '🔄 Creating Team...' : '🚀 Create Team'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          🏆 Your Fantasy Teams ({teams.length})
        </h2>
        
        {teams.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="text-6xl mb-4">🏈</div>
              <h3 className="text-xl font-semibold mb-2">No teams yet!</h3>
              <p className="text-gray-600">Create your first fantasy team to get started.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {teams.map((team: Team) => (
              <Card key={team.id} className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-blue-300">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{team.name}</CardTitle>
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      {team.league}
                    </Badge>
                  </div>
                  <CardDescription>
                    Created {team.created_at.toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    onClick={() => onTeamSelected(team)} 
                    variant="outline" 
                    className="w-full"
                  >
                    📋 Manage Roster
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}