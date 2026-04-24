from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from auth.security import require_role
from database import get_db
from models import Alert, Medication, User, Vital
from schemas import CaregiverOverviewResponse, ElderlySnapshot, HealthInsightResponse
from services.ai_advisor import analyze_vitals
from services.notification_service import build_medication_history, calculate_adherence


router = APIRouter(prefix="/caregiver", tags=["Caregiver"])


@router.get("/overview", response_model=CaregiverOverviewResponse)
def caregiver_overview(
    caregiver: User = Depends(require_role("caregiver")),
    db: Session = Depends(get_db),
):
    elderly_users = (
        db.query(User)
        .options(joinedload(User.medications).joinedload(Medication.logs), joinedload(User.vitals), joinedload(User.alerts))
        .filter(User.role == "elderly")
        .all()
    )

    monitored_users = []
    for user in elderly_users:
        latest_vital = sorted(user.vitals, key=lambda vital: vital.timestamp)[-1] if user.vitals else None
        history = build_medication_history(user.medications)
        adherence, missed = calculate_adherence(history)
        insight_payload = analyze_vitals(
            {
                "blood_pressure": latest_vital.blood_pressure if latest_vital else "120/80",
                "heart_rate": latest_vital.heart_rate if latest_vital else 72,
                "oxygen": latest_vital.oxygen if latest_vital else 98,
                "glucose": latest_vital.glucose if latest_vital else 110,
            }
        )
        recent_alerts = sorted(user.alerts, key=lambda alert: alert.created_at, reverse=True)[:5]
        monitored_users.append(
            ElderlySnapshot(
                user=user,
                latest_vital=latest_vital,
                medication_adherence=adherence,
                missed_medications=missed,
                recent_alerts=recent_alerts,
                insights=HealthInsightResponse(**insight_payload),
            )
        )

    return {"monitored_users": monitored_users}


@router.get("/users/{user_id}")
def caregiver_user_detail(
    user_id: int,
    caregiver: User = Depends(require_role("caregiver")),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id, User.role == "elderly").first()
    if not user:
        raise HTTPException(status_code=404, detail="Elderly user not found")

    vitals = db.query(Vital).filter(Vital.user_id == user.id).order_by(Vital.timestamp.desc()).limit(10).all()
    alerts = db.query(Alert).filter(Alert.user_id == user.id).order_by(Alert.created_at.desc()).limit(10).all()
    medications = db.query(Medication).filter(Medication.user_id == user.id).all()
    history = build_medication_history(medications)
    adherence, missed = calculate_adherence(history)

    return {
        "user": user,
        "vitals": vitals,
        "alerts": alerts,
        "medications": medications,
        "medication_history": history,
        "medication_adherence": adherence,
        "missed_medications": missed,
    }
