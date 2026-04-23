import React from 'react';
import { Gavel } from 'lucide-react';
import { formatRupee } from '../../utils/formatters';
import { PLAYER_IMAGES } from '../../constants/auctionData';
import { Button } from '../shared/Button';

export const AdminPool = ({ players, onSetActive }) => {
  const unsoldPlayers = players.filter(p => !p.is_sold);

  return (
    <div className="py-20 text-center relative z-10">
      <Gavel className="w-20 h-20 text-gray-700 mx-auto mb-6 transform -rotate-12 transition-transform hover:rotate-0" />
      <h2 className="text-3xl text-gray-400 font-bold mb-8">No active player in auction</h2>
      
      <div className="max-w-md mx-auto text-left bg-iplDark/90 p-5 rounded-xl border border-gray-700 shadow-2xl">
         <h3 className="font-bold text-gray-300 mb-4 border-b border-gray-700 pb-2 flex justify-between">
           <span>Admin Pool</span>
           <span className="text-gray-500 font-normal">{unsoldPlayers.length} left</span>
         </h3>
         <div className="space-y-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
           {unsoldPlayers.map(p => (
             <div key={p.id} className="flex justify-between items-center bg-gray-800 p-3 rounded-lg hover:bg-gray-700 transition-colors group">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-gray-900 overflow-hidden border border-gray-600">
                     <img 
                        src={PLAYER_IMAGES[p.name] || `https://ui-avatars.com/api/?name=${p.name}&background=202020&color=eab308`} 
                        className="w-full h-full object-cover" 
                        alt={p.name}
                     />
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">{p.name}</p>
                    <p className="text-xs text-gray-400">{formatRupee(p.base_price)}</p>
                  </div>
                </div>
                <Button 
                  onClick={() => onSetActive(p.id)}
                  variant="active"
                  className="text-xs px-4 py-2 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  Start Bid
                </Button>
             </div>
           ))}
           {unsoldPlayers.length === 0 && <p className="text-sm text-center text-gray-500 py-4">All players auctioned.</p>}
         </div>
      </div>
    </div>
  );
};
