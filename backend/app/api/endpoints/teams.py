from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.models import Team
from app.schemas import team as schemas

router = APIRouter()

@router.get("/", response_model=List[schemas.Team])
def read_teams(db: Session = Depends(get_db)):
    return db.query(Team).all()
