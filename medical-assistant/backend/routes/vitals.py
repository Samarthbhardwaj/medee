from datetime import datetime

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from auth.security import get_current_user
from database import get_db
from models import Alert, User, Vital
from schemas import HealthInsightResponse, VitalCreate, VitalResponse, VitalsSummaryResponse
from services.ai_advisor import analyze_vitals


router = APIRouter(prefix="/vitals", tags=["Vitals"])


@router.get("", response_model=list[VitalResponse])
def list_vitals(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(Vital)
        .filter(Vital.user_id == current_user.id)
        .order_by(Vital.timestamp.asc())
        .all()
    )


@router.post("", response_model=VitalResponse, status_code=status.HTTP_201_CREATED)
def create_vital(
    payload: VitalCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    vital = Vital(user_id=current_user.id, timestamp=datetime.utcnow(), **payload.model_dump())
    db.add(vital)

    analysis = analyze_vitals(payload.model_dump())
    if analysis["status"] == "critical":
        db.add(
            Alert(
                user_id=current_user.id,
                message="Critical vital reading detected. Immediate follow-up recommended.",
            )
        )

    db.commit()
    db.refresh(vital)
    return vital


@router.get("/summary", response_model=VitalsSummaryResponse)
def vitals_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    history = (
        db.query(Vital)
        .filter(Vital.user_id == current_user.id)
        .order_by(Vital.timestamp.asc())
        .all()
    )
    latest = history[-1] if history else None
    insights = analyze_vitals(
        {
            "blood_pressure": latest.blood_pressure if latest else "120/80",
            "heart_rate": latest.heart_rate if latest else 72,
            "oxygen": latest.oxygen if latest else 98,
            "glucose": latest.glucose if latest else 110,
        }
    )
    return {
        "latest": latest,
        "history": history,
        "insights": HealthInsightResponse(**insights),
    }
