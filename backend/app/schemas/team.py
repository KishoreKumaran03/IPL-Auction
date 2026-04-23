from pydantic import BaseModel
from decimal import Decimal
from typing import List, Optional

class TeamBase(BaseModel):
    name: str
    short_name: str
    purse: Decimal
    overseas_count: int = 0
    indian_count: int = 0
    total_players: int = 0

class TeamCreate(TeamBase):
    pass

class Team(TeamBase):
    id: int

    class Config:
        from_attributes = True
