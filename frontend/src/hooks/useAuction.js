import { useState, useEffect, useRef, useCallback } from 'react';

export const useAuction = (selectedTeamId, gameMode, teams, players, fetchData) => {
  const [activePlayer, setActivePlayer] = useState(null);
  const [currentBidDetails, setCurrentBidDetails] = useState({ bid: 0, highestBidderId: null, rtmUsed: false });
  const [soldMessage, setSoldMessage] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('Connecting...');
  const [countdown, setCountdown] = useState(null);

  const ws = useRef(null);
  const activePlayerRef = useRef(activePlayer);

  useEffect(() => {
    activePlayerRef.current = activePlayer;
  }, [activePlayer]);

  const handleSold = useCallback(async (rtmUsed = false) => {
    try {
      let url = `http://localhost:8000/sold?rtm_used=${rtmUsed}`;
      if (rtmUsed) {
        const prevTeam = teams.find(t => t.short_name === activePlayer?.previous_team);
        if (prevTeam) {
            url += `&rtm_team_id=${prevTeam.id}`;
        }
      }
      await fetch(url, { method: 'POST' });
    } catch (e) {
      console.error(e);
    }
  }, [teams, activePlayer]);

  const handleSetActivePlayer = useCallback(async (playerId) => {
    try {
      await fetch(`http://localhost:8000/players/set_active/${playerId}`, { method: 'POST' });
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleBid = useCallback(async () => {
    if (!selectedTeamId || !activePlayer) return;
    try {
      const res = await fetch(`http://localhost:8000/bid?team_id=${selectedTeamId}`, { method: 'POST' });
      if (!res.ok) {
        const error = await res.json();
        alert(error.detail || "Bid failed");
      }
    } catch (e) {
      console.error(e);
    }
  }, [selectedTeamId, activePlayer]);

  // WebSocket Setup
  useEffect(() => {
    ws.current = new WebSocket('ws://localhost:8000/ws');
    ws.current.onopen = () => setConnectionStatus('Connected');
    ws.current.onclose = () => setConnectionStatus('Disconnected');
    
    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'NEW_PLAYER') {
        setActivePlayer(data.player);
        setCurrentBidDetails({ bid: data.player.current_bid || 0, highestBidderId: null, rtmUsed: false });
        setSoldMessage(null);
      } else if (data.type === 'BID_UPDATE') {
        setCurrentBidDetails((prev) => ({ ...prev, bid: data.new_bid, highestBidderId: data.team_id }));
      } else if (data.type === 'SOLD') {
        setSoldMessage({
          playerName: activePlayerRef.current?.name,
          amount: data.amount,
          teamName: data.team_name,
          rtmUsed: data.rtm_used
        });
        setActivePlayer(null);
        fetchData();
        setTimeout(() => setSoldMessage(null), 5000);
      } else if (data.type === 'UNSOLD') {
        setSoldMessage({
          playerName: activePlayerRef.current?.name,
          amount: 0,
          teamName: 'Unsold',
          rtmUsed: false
        });
        setActivePlayer(null);
        fetchData();
        setTimeout(() => setSoldMessage(null), 5000);
      }
    };

    return () => {
      if (ws.current) ws.current.close();
    };
  }, [fetchData]);

  // Countdown Logic
  useEffect(() => {
    if (activePlayer && currentBidDetails.bid > 0 && currentBidDetails.highestBidderId) {
      setCountdown(5);
    } else {
      setCountdown(null);
    }
  }, [currentBidDetails.bid, currentBidDetails.highestBidderId, activePlayer]);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      if (currentBidDetails.highestBidderId) handleSold(false);
      setCountdown(null);
      return;
    }
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, currentBidDetails.highestBidderId, handleSold]);

  // AI Logic
  useEffect(() => {
    if (gameMode !== 'single' || !activePlayer || !selectedTeamId) return;

    const timer = setTimeout(() => {
      const aiTeams = teams.filter(t => t.id !== parseInt(selectedTeamId));
      const nextRequiredBid = currentBidDetails.bid === 0 ? activePlayer.base_price : (currentBidDetails.bid < 50000000 ? currentBidDetails.bid + 2000000 : currentBidDetails.bid + 5000000);
      const eligibleAITeams = aiTeams.filter(t => t.purse >= nextRequiredBid && t.id !== currentBidDetails.highestBidderId);
      
      if (eligibleAITeams.length === 0) return;

      let bidProbability = 0.8;
      if (currentBidDetails.bid > activePlayer.base_price * 4) bidProbability = 0.4;
      if (currentBidDetails.bid > activePlayer.base_price * 8) bidProbability = 0.1;
      
      if (Math.random() < bidProbability) {
        const randomTeam = eligibleAITeams[Math.floor(Math.random() * eligibleAITeams.length)];
        fetch(`http://localhost:8000/bid?team_id=${randomTeam.id}`, { method: 'POST' }).catch(console.error);
      }
    }, Math.random() * 2000 + 1500);

    return () => clearTimeout(timer);
  }, [activePlayer, currentBidDetails.bid, gameMode, selectedTeamId, teams, currentBidDetails.highestBidderId]);

  return {
    activePlayer,
    currentBidDetails,
    soldMessage,
    connectionStatus,
    countdown,
    handleBid,
    handleSold,
    handleSetActivePlayer
  };
};
