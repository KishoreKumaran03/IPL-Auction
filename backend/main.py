from fastapi import FastAPI, Depends, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import json
import logging

import models, database, auction_engine
from database import get_db

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="IPL 2026 Auction API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"Client connected. Total: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            logger.info(f"Client disconnected. Total: {len(self.active_connections)}")

    async def broadcast(self, message: dict):
        # We need to broadcast safely
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_text(json.dumps(message))
            except Exception as e:
                logger.error(f"Failed to send message: {e}")
                disconnected.append(connection)
        for d in disconnected:
            self.disconnect(d)

manager = ConnectionManager()

@app.on_event("startup")
def startup():
    pass

@app.get("/teams")
def read_teams(db: Session = Depends(get_db)):
    return db.query(models.Team).all()

@app.get("/players")
def read_players(db: Session = Depends(get_db)):
    return db.query(models.Player).all()

@app.post("/set_active_player/{player_id}")
async def set_active_player(player_id: int, db: Session = Depends(get_db)):
    player = db.query(models.Player).filter(models.Player.id == player_id).first()
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    
    current = float(player.current_bid) if player.current_bid else 0.0
    auction_engine.auction_state.set_active_player(player.id, current)
    
    await manager.broadcast({
        "type": "NEW_PLAYER",
        "player": {
            "id": player.id,
            "name": player.name,
            "role": player.role,
            "base_price": float(player.base_price),
            "current_bid": current,
            "previous_team": player.previous_team
        }
    })
    return {"message": "Active player set", "player_id": player.id}

@app.post("/bid")
async def place_bid(team_id: int, db: Session = Depends(get_db)):
    state = auction_engine.auction_state
    if not state.active_player_id:
        raise HTTPException(status_code=400, detail="No active player in auction")
        
    player = db.query(models.Player).filter(models.Player.id == state.active_player_id).first()
    team = db.query(models.Team).filter(models.Team.id == team_id).first()
    
    if float(team.purse) <= state.highest_bid:
        raise HTTPException(status_code=400, detail="Insufficient purse amount")
        
    next_bid_amount = auction_engine.calculate_next_bid(state.highest_bid, float(player.base_price))
    
    if float(team.purse) < next_bid_amount:
         raise HTTPException(status_code=400, detail="Cannot afford the next required bid increment")
         
    state.highest_bid = next_bid_amount
    state.highest_bid_team_id = team_id
    
    player.current_bid = next_bid_amount
    
    new_bid = models.Bid(player_id=player.id, team_id=team.id, amount=next_bid_amount)
    db.add(new_bid)
    db.commit()
    
    await manager.broadcast({
        "type": "BID_UPDATE",
        "player_id": player.id,
        "new_bid": float(next_bid_amount),
        "team_id": team.id,
        "team_name": team.name,
        "team_short": team.short_name,
        "purse_remaining": float(float(team.purse) - next_bid_amount)
    })
    
    return {"message": "Bid accepted", "new_bid": next_bid_amount}

@app.post("/sold")
async def sold_player(rtm_used: bool = False, rtm_team_id: int = None, db: Session = Depends(get_db)):
    state = auction_engine.auction_state
    if not state.active_player_id:
         raise HTTPException(status_code=400, detail="No active player")
         
    # Handle unsold
    if state.highest_bid_team_id is None and not rtm_used:
         player = db.query(models.Player).filter(models.Player.id == state.active_player_id).first()
         player.is_sold = False
         db.commit()
         await manager.broadcast({"type": "UNSOLD", "player_id": player.id})
         state.reset()
         return {"message": "Player unsold"}
         
    final_team_id = state.highest_bid_team_id
    if rtm_used and rtm_team_id:
         final_team_id = rtm_team_id
         
    player = db.query(models.Player).filter(models.Player.id == state.active_player_id).first()
    team = db.query(models.Team).filter(models.Team.id == final_team_id).first()
    
    team.purse = float(team.purse) - state.highest_bid
    team.total_players += 1
    
    player.is_sold = True
    player.sold_to = team.id
    player.current_bid = state.highest_bid
    
    db.commit()
    
    await manager.broadcast({
        "type": "SOLD",
        "player_id": player.id,
        "team_id": team.id,
        "team_name": team.name,
        "amount": float(state.highest_bid),
        "rtm_used": rtm_used,
        "purse": float(team.purse)
    })
    
    state.reset()
    return {"message": "Player Sold", "team_id": final_team_id}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep connection alive, though logic is primarily server-push
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
