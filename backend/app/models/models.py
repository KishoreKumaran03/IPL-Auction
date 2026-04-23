from sqlalchemy import Column, Integer, String, DECIMAL, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from app.core.database import Base
import enum
from datetime import datetime

class RoleEnum(str, enum.Enum):
    Batsman = "Batsman"
    Bowler = "Bowler"
    AllRounder = "All-Rounder"
    WicketKeeper = "Wicket-Keeper"

class Team(Base):
    __tablename__ = "teams"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    short_name = Column(String(10), nullable=False)
    purse = Column(DECIMAL(12, 2), default=1200000000.00)
    overseas_count = Column(Integer, default=0)
    indian_count = Column(Integer, default=0)
    total_players = Column(Integer, default=0)
    
    players = relationship("Player", back_populates="team")
    bids = relationship("Bid", back_populates="team")

class Player(Base):
    __tablename__ = "players"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False)
    base_price = Column(DECIMAL(12, 2), nullable=False)
    current_bid = Column(DECIMAL(12, 2), default=0)
    previous_team = Column(String(10))
    is_sold = Column(Boolean, default=False)
    sold_to = Column(Integer, ForeignKey("teams.id"))
    
    team = relationship("Team", back_populates="players")
    bids = relationship("Bid", back_populates="player")

class Bid(Base):
    __tablename__ = "bids"
    id = Column(Integer, primary_key=True, index=True)
    player_id = Column(Integer, ForeignKey("players.id"))
    team_id = Column(Integer, ForeignKey("teams.id"))
    amount = Column(DECIMAL(12, 2), nullable=False)
    bid_time = Column(DateTime, default=datetime.utcnow)
    
    player = relationship("Player", back_populates="bids")
    team = relationship("Team", back_populates="bids")
