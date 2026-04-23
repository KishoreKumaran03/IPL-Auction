import React, { useEffect, useState, useCallback } from 'react';
import { Header } from './components/layout/Header';
import { Leaderboard } from './components/auction/Leaderboard';
import { PlayerCard } from './components/auction/PlayerCard';
import { AdminPool } from './components/auction/AdminPool';
import { SoldModal } from './components/auction/SoldModal';
import { useAuction } from './hooks/useAuction';

export default function App() {
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [gameMode, setGameMode] = useState('multi');

  const fetchData = useCallback(async () => {
    try {
      const [teamsRes, playersRes] = await Promise.all([
        fetch('http://localhost:8000/teams'),
        fetch('http://localhost:8000/players')
      ]);
      setTeams(await teamsRes.json());
      setPlayers(await playersRes.json());
    } catch (error) {
      console.error("Error fetching initial data", error);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const {
    activePlayer,
    currentBidDetails,
    soldMessage,
    connectionStatus,
    countdown,
    handleBid,
    handleSold,
    handleSetActivePlayer
  } = useAuction(selectedTeamId, gameMode, teams, players, fetchData);

  const selectedTeam = teams.find(t => t.id === parseInt(selectedTeamId));
  const highestBidderTeam = teams.find(t => t.id === currentBidDetails.highestBidderId);

  return (
    <div className="min-h-screen bg-iplDark text-white p-6 font-sans">
      <Header 
        gameMode={gameMode}
        setGameMode={setGameMode}
        connectionStatus={connectionStatus}
        selectedTeamId={selectedTeamId}
        setSelectedTeamId={setSelectedTeamId}
        teams={teams}
      />

      <SoldModal soldMessage={soldMessage} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6 animate-fade-in">
          {activePlayer ? (
            <PlayerCard 
              activePlayer={activePlayer}
              currentBidDetails={currentBidDetails}
              highestBidderTeam={highestBidderTeam}
              selectedTeam={selectedTeam}
              onBid={handleBid}
              onSold={handleSold}
              countdown={countdown}
            />
          ) : (
            <AdminPool 
              players={players}
              onSetActive={handleSetActivePlayer}
            />
          )}
        </div>

        <Leaderboard teams={teams} />
      </div>
    </div>
  );
}
