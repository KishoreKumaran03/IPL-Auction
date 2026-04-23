import React from 'react';
import { Trophy, CircleDollarSign } from 'lucide-react';
import { formatRupee } from '../../utils/formatters';
import { TEAM_LOGOS } from '../../constants/auctionData';

export const Leaderboard = ({ teams }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold flex items-center space-x-2 text-white border-b border-gray-800 pb-2">
        <Trophy className="w-5 h-5 text-iplGold" /> <span>Leaderboard & Purses</span>
      </h3>
      <div className="grid grid-cols-1 gap-4 max-h-[80vh] overflow-y-auto pr-2 custom-scrollbar">
        {teams.sort((a, b) => b.purse - a.purse).map(team => (
          <div key={team.id} className="bg-iplBlue p-4 rounded-xl border border-gray-800 shadow flex justify-between items-center transition-all duration-300 hover:border-gray-500 hover:scale-[1.02] cursor-default">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white/10 rounded-full flex flex-shrink-0 items-center justify-center p-2">
                <img src={TEAM_LOGOS[team.short_name]} alt={team.short_name} className="w-full h-full object-contain" />
              </div>
              <div>
                <h4 className="font-bold text-lg text-white">{team.short_name}</h4>
                <p className="text-xs text-gray-400 w-24 truncate" title={team.name}>{team.name}</p>
                <p className="text-xs text-gray-500 mt-1 font-semibold">{team.total_players} players</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-400 flex justify-end items-center"><CircleDollarSign className="w-3 h-3 mr-1"/> Remaining</p>
              <p className="font-black text-green-400 text-lg md:text-xl drop-shadow">{formatRupee(team.purse)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
