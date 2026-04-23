import React from 'react';
        import { Trophy } from 'lucide-react';
        import { Button } from '../shared/Button';
        import { formatRupee } from '../../utils/formatters';

        export const Header = ({ gameMode, setGameMode, connectionStatus, selectedTeamId, setSelectedTeamId, teams }) => {
          return (
            <header className="flex flex-col md:flex-row justify-between items-center border-b border-iplBlue pb-4 mb-6 gap-4">
              <div className="flex items-center space-x-3">
                <Trophy className="text-iplGold w-8 h-8" />
                <h1 className="text-2xl font-bold uppercase tracking-wider text-iplGold">IPL 2026 Mega Auction</h1>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <div className="flex bg-gray-800 rounded p-1">
                  <Button 
                    variant={gameMode === 'single' ? 'active' : 'secondary'} 
                    onClick={() => setGameMode('single')}
                    className="px-4 py-1 text-sm"
                  >
                    Single Player (AI)
                  </Button>
                  <Button 
                    variant={gameMode === 'multi' ? 'active' : 'secondary'} 
                    onClick={() => setGameMode('multi')}
                    className="px-4 py-1 text-sm"
                  >
                    Multiplayer
                  </Button>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${connectionStatus === 'Connected' ? 'bg-green-600' : 'bg-red-600'}`}>
                  {connectionStatus}
                </span>
                <select 
                  className="bg-iplBlue text-white border border-gray-700 rounded p-2 focus:ring focus:ring-iplGold outline-none"
                  value={selectedTeamId}
                  onChange={(e) => setSelectedTeamId(e.target.value)}
                >
                  <option value="">Select Team to Demo As...</option>
                  {teams.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.short_name}) - {formatRupee(t.purse)}</option>
                  ))}
                </select>
              </div>
            </header>
          );
        };
        
