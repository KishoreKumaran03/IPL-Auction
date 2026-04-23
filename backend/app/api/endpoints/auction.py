from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import Player, Team, Bid
from app.api.websocket import manager
from app.services import auction_engine

router = APIRouter()

@router.post("/bid")
async def place_bid(team_id: int, db: Session = Depends(get_db)):
    state = auction_engine.auction_state
    if not state.active_player_id:
        raise HTTPException(status_code=400, detail="No active player in auction")
        
    player = db.query(Player).filter(Player.id == state.active_player_id).first()
    team = db.query(Team).filter(Team.id == team_id).first()
    
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    if float(team.purse) <= state.highest_bid:
        raise HTTPException(status_code=400, detail="Insufficient purse amount")
        
    next_bid_amount = auction_engine.calculate_next_bid(state.highest_bid, float(player.base_price))
    
    if float(team.purse) < next_bid_amount:
         raise HTTPException(status_code=400, detail="Cannot afford the next required bid increment")
         
    state.highest_bid = next_bid_amount
    state.highest_bid_team_id = team_id
    
    player.current_bid = next_bid_amount
    
    new_bid = Bid(player_id=player.id, team_id=team.id, amount=next_bid_amount)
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

@router.post("/sold")
async def sold_player(rtm_used: bool = False, rtm_team_id: int = None, db: Session = Depends(get_db)):
    state = auction_engine.auction_state
    if not state.active_player_id:
         raise HTTPException(status_code=400, detail="No active player")
         
    # Handle unsold
    if state.highest_bid_team_id is None and not rtm_used:
         player = db.query(Player).filter(Player.id == state.active_player_id).first()
         player.is_sold = False
         db.commit()
         await manager.broadcast({"type": "UNSOLD", "player_id": player.id})
         state.reset()
         return {"message": "Player unsold"}
         
    final_team_id = state.highest_bid_team_id
    if rtm_used and rtm_team_id:
         final_team_id = rtm_team_id
         
    player = db.query(Player).filter(Player.id == state.active_player_id).first()
    team = db.query(Team).filter(Team.id == final_team_id).first()
    
    if not team:
        raise HTTPException(status_code=404, detail="Target team not found")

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
