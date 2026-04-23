import React from 'react';
import { Shield, IndianRupee, CheckCircle2 } from 'lucide-react';
import { formatRupee } from '../../utils/formatters';
import { TEAM_LOGOS, PLAYER_IMAGES, PLAYER_STATS } from '../../constants/auctionData';
import { Button } from '../shared/Button';

export const PlayerCard = ({ 
  activePlayer, 
  currentBidDetails, 
  highestBidderTeam, 
  selectedTeam, 
  onBid, 
  onSold, 
  countdown 
}) => {
  const nextRequiredBid = currentBidDetails.bid === 0 
    ? activePlayer.base_price 
    : (currentBidDetails.bid < 50000000 ? currentBidDetails.bid + 2000000 : currentBidDetails.bid + 5000000);
  
  const canAfford = selectedTeam && selectedTeam.purse >= nextRequiredBid;
  const isHighestBidder = selectedTeam && currentBidDetails.highestBidderId === selectedTeam.id;

  return (
    <div className="bg-iplBlue/50 p-6 rounded-xl border border-gray-800 shadow-xl relative overflow-hidden transition-all duration-300">
      <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start">
        <div className="w-full md:w-1/3 flex flex-col items-center shrink-0">
          <div className="w-48 h-48 bg-gray-900 border-4 border-iplGold rounded-full overflow-hidden shadow-[0_0_20px_rgba(234,179,8,0.3)] group">
            <img 
              src={PLAYER_IMAGES[activePlayer.name] || `https://ui-avatars.com/api/?name=${activePlayer.name}&background=202020&color=eab308&size=256`} 
              alt={activePlayer.name} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          </div>
          {PLAYER_STATS[activePlayer.name] && (
            <div className="mt-6 w-full bg-iplDark/80 p-4 rounded-lg border border-gray-700">
              <h4 className="text-gray-400 text-xs font-bold uppercase mb-2 tracking-wider border-b border-gray-700 pb-1">IPL Stats Profile</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {Object.entries(PLAYER_STATS[activePlayer.name]).map(([key, val]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-gray-500 capitalize">{key}</span>
                    <span className="font-semibold text-iplGoldLight">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 space-y-4 w-full">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-4xl font-black text-white tracking-tight">{activePlayer.name}</h2>
              <div className="text-iplGold font-semibold text-lg flex items-center space-x-2 mt-2">
                <Shield className="w-5 h-5" /> <span>{activePlayer.role}</span>
                {activePlayer.previous_team && (
                  <span className="flex items-center space-x-1 text-gray-300 bg-gray-800 px-2 py-0.5 rounded text-sm ml-2 border border-gray-700">
                    <img src={TEAM_LOGOS[activePlayer.previous_team] || ''} className="w-4 h-4 object-contain" alt="prev team" />
                    <span>Ex-{activePlayer.previous_team}</span>
                  </span>
                )}
              </div>
            </div>
            <div className="text-right">
               <p className="text-sm text-gray-400 uppercase tracking-wider">Base Price</p>
               <p className="text-2xl font-bold text-white bg-iplDark px-3 py-1 rounded shadow-inner mt-1">{formatRupee(activePlayer.base_price)}</p>
            </div>
          </div>

          <div className="bg-iplDark border border-gray-700 p-6 rounded-xl text-center mt-6 relative overflow-hidden transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-t from-iplGold/5 to-transparent"></div>
            <p className="text-gray-400 uppercase tracking-wider text-sm mb-2 relative z-10">Current Bid</p>
            <p className="text-6xl md:text-7xl font-black text-green-400 mb-2 relative z-10 drop-shadow-lg">{formatRupee(currentBidDetails.bid)}</p>
            {highestBidderTeam ? (
              <div className="flex items-center justify-center space-x-2 mt-4 relative z-10 bg-gray-900 mx-auto w-max px-4 py-2 rounded-full border border-gray-700">
                <span className="text-sm text-gray-400">Leading:</span>
                <img src={TEAM_LOGOS[highestBidderTeam.short_name]} alt={highestBidderTeam.short_name} className="h-6 w-6 object-contain" />
                <span className="font-bold text-iplGold">{highestBidderTeam.name}</span>
              </div>
            ) : (
               <p className="text-lg text-gray-500 relative z-10">Awaiting opening bid...</p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-6">
            <Button 
              onClick={onBid}
              disabled={!canAfford || isHighestBidder}
              variant="primary"
              className="flex-1 py-4 text-xl"
            >
              <IndianRupee className="w-6 h-6" />
              <span>{isHighestBidder ? 'Winning Bidder' : currentBidDetails.bid === 0 ? 'Place Opening Bid' : `Bid ${formatRupee(nextRequiredBid)}`}</span>
            </Button>
            
            <div className="flex flex-col gap-2 min-w-[140px]">
               {countdown !== null ? (
                  <div className="bg-red-600/20 text-red-500 border border-red-500 font-bold py-2 px-6 rounded-lg flex items-center justify-center space-x-2 animate-pulse h-full">
                    <span>Sold in {countdown}s</span>
                  </div>
               ) : (
                  <div className="bg-gray-800/80 text-gray-500 font-bold py-2 px-6 rounded-lg flex items-center justify-center h-full">
                    <span>Awaiting Bid</span>
                  </div>
               )}
            </div>
          </div>

          {activePlayer.previous_team && countdown !== null && selectedTeam && selectedTeam.short_name === activePlayer.previous_team && (
            <div className="mt-2 animate-fade-in">
              <Button 
                onClick={() => onSold(true)}
                variant="purple"
                className="w-full py-3"
              >
                <CheckCircle2 className="w-5 h-5"/> <span>Use Right To Match (RTM) at {formatRupee(currentBidDetails.bid)}</span>
              </Button>
            </div>
          )}
          {!canAfford && selectedTeam && <p className="text-red-500 text-sm font-bold text-center mt-2 animate-pulse">Insufficient Purse to Bid!</p>}
        </div>
      </div>
    </div>
  );
};
