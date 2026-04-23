from pydantic import BaseModel
from decimal import Decimal
from typing import Optional

class PlayerBase(BaseModel):
    name: str
    role: str
    base_price: Decimal
    previous_team: Optional[str] = None

class PlayerCreate(PlayerBase):
    pass

class Player(PlayerBase):
    id: int
    current_bid: Decimal
    is_sold: bool
    sold_to: Optional[int] = None

    class Config:
        from_attributes = True
