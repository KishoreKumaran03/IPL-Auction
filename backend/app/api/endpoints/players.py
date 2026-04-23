from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.models import Player, Team, Bid
from app.schemas import player as schemas
from app.api.websocket import manager
from app.services.auction_engine import auction_state

router = APIRouter()

@router.get("/", response_model=List[schemas.Player])
def read_players(db: Session = Depends(get_db)):
    return db.query(Player).all()

@router.post("/set_active/{player_id}")
async def set_active_player(player_id: int, db: Session = Depends(get_db)):
    player = db.query(Player).filter(Player.id == player_id).first()
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    
    current = float(player.current_bid) if player.current_bid else 0.0
    auction_state.set_active_player(player.id, current)
    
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
