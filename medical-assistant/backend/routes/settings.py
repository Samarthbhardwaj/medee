from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from auth.security import get_current_user
from database import get_db
from models import User
from schemas import SettingsUpdate, UserResponse


router = APIRouter(prefix="/settings", tags=["Settings"])


@router.get("", response_model=UserResponse)
def get_settings(current_user: User = Depends(get_current_user)):
    return current_user


@router.put("", response_model=UserResponse)
def update_settings(
    payload: SettingsUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    for field, value in payload.model_dump().items():
        setattr(current_user, field, value)
    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return current_user
