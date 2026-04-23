import React from 'react';
import { Gavel, XCircle } from 'lucide-react';
import { formatRupee } from '../../utils/formatters';

export const SoldModal = ({ soldMessage }) => {
  if (!soldMessage) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in p-4">
      <div className="bg-iplBlue border-2 border-iplGold p-6 md:p-10 rounded-2xl shadow-2xl text-center transform scale-110 max-w-sm w-full">
        {soldMessage.teamName === 'Unsold' ? (
            <>
              <XCircle className="w-16 md:w-24 h-16 md:h-24 text-red-500 mx-auto mb-4 animate-bounce-short" />
              <h2 className="text-3xl md:text-5xl font-black text-red-500 uppercase tracking-widest mb-2">UNSOLD</h2>
            </>
        ) : (
            <>
              <Gavel className="w-16 md:w-24 h-16 md:h-24 text-iplGold mx-auto mb-4 animate-bounce-short" />
              <h2 className="text-4xl md:text-6xl font-black text-iplGold uppercase tracking-widest mb-2">SOLD!</h2>
              <p className="text-xl md:text-2xl text-white mb-4">To <span className="font-bold text-iplGoldLight">{soldMessage.teamName}</span></p>
              <p className="text-3xl md:text-4xl font-extrabold text-green-400 mb-4">{formatRupee(soldMessage.amount)}</p>
              {soldMessage.rtmUsed && <p className="text-lg md:text-xl font-bold text-blue-400 bg-blue-900/30 py-1 px-4 inline-block rounded-full">via RTM Card</p>}
            </>
        )}
        <p className="text-lg md:text-xl text-gray-400 mt-6">{soldMessage.playerName}</p>
      </div>
    </div>
  );
};
