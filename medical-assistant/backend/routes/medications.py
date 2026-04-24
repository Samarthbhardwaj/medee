from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from auth.security import get_current_user
from database import get_db
from models import Medication, MedicationLog, User
from schemas import (
    MedicationCreate,
    MedicationLogResponse,
    MedicationResponse,
    TakeMedicationRequest,
)
from services.notification_service import build_medication_history


router = APIRouter(prefix="/medications", tags=["Medications"])


@router.get("", response_model=list[MedicationResponse])
def list_medications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(Medication)
        .filter(Medication.user_id == current_user.id)
        .order_by(Medication.schedule_time.asc())
        .all()
    )


@router.post("", response_model=MedicationResponse, status_code=status.HTTP_201_CREATED)
def create_medication(
    payload: MedicationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    medication = Medication(user_id=current_user.id, **payload.model_dump())
    db.add(medication)
    db.commit()
    db.refresh(medication)
    return medication


@router.get("/history", response_model=list[MedicationLogResponse])
def medication_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    medications = (
        db.query(Medication)
        .options(joinedload(Medication.logs))
        .filter(Medication.user_id == current_user.id)
        .all()
    )
    return build_medication_history(medications)


@router.post("/{medication_id}/take", response_model=MedicationLogResponse)
def take_medication(
    medication_id: int,
    payload: TakeMedicationRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    medication = (
        db.query(Medication)
        .options(joinedload(Medication.logs))
        .filter(Medication.id == medication_id, Medication.user_id == current_user.id)
        .first()
    )
    if not medication:
        raise HTTPException(status_code=404, detail="Medication not found")

    scheduled_for = payload.scheduled_for or datetime.combine(datetime.utcnow().date(), medication.schedule_time)
    existing_log = (
        db.query(MedicationLog)
        .filter(
            MedicationLog.medication_id == medication.id,
            MedicationLog.user_id == current_user.id,
            MedicationLog.scheduled_for == scheduled_for,
        )
        .first()
    )
    if existing_log:
        existing_log.status = "taken"
        existing_log.taken_at = datetime.utcnow()
        db.commit()
        db.refresh(existing_log)
        return {
            "id": f"{existing_log.medication_id}-{existing_log.scheduled_for.isoformat()}",
            "medication_id": medication.id,
            "medicine_name": medication.medicine_name,
            "dosage": medication.dosage,
            "scheduled_for": existing_log.scheduled_for,
            "status": existing_log.status,
            "taken_at": existing_log.taken_at,
        }

    log = MedicationLog(
        medication_id=medication.id,
        user_id=current_user.id,
        status="taken",
        scheduled_for=scheduled_for,
        taken_at=datetime.utcnow(),
    )
    db.add(log)
    db.commit()
    db.refresh(log)

    return {
        "id": f"{log.medication_id}-{log.scheduled_for.isoformat()}",
        "medication_id": medication.id,
        "medicine_name": medication.medicine_name,
        "dosage": medication.dosage,
        "scheduled_for": log.scheduled_for,
        "status": log.status,
        "taken_at": log.taken_at,
    }
