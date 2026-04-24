from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from auth.security import get_current_user
from database import get_db
from models import Alert, User
from schemas import AlertResponse, SosRequest, SosResponse
from services.sos_service import build_sos_message, get_emergency_contacts


router = APIRouter(prefix="/alerts", tags=["Alerts"])


@router.get("", response_model=list[AlertResponse])
def list_alerts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(Alert)
        .filter(Alert.user_id == current_user.id)
        .order_by(Alert.created_at.desc())
        .all()
    )


@router.post("/sos", response_model=SosResponse, status_code=status.HTTP_201_CREATED)
def send_sos(
    payload: SosRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    message = build_sos_message(
        current_user,
        payload.latitude,
        payload.longitude,
        payload.location_label,
    )
    alert = Alert(user_id=current_user.id, message=message)
    db.add(alert)
    db.commit()
    db.refresh(alert)

    return {
        "alert": alert,
        "emergency_contacts": get_emergency_contacts(current_user),
    }
