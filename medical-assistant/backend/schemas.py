from datetime import datetime, time
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6)
    role: str = Field(pattern="^(elderly|caregiver)$")


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    role: str
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    address: Optional[str] = None
    enable_voice_prompts: bool
    enable_medication_notifications: bool


class SettingsUpdate(BaseModel):
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    address: Optional[str] = None
    enable_voice_prompts: bool = False
    enable_medication_notifications: bool = True


class MedicationCreate(BaseModel):
    medicine_name: str
    dosage: str
    schedule_time: time


class MedicationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    medicine_name: str
    dosage: str
    schedule_time: time


class MedicationLogResponse(BaseModel):
    id: str
    medication_id: int
    medicine_name: str
    dosage: str
    scheduled_for: datetime
    status: str
    taken_at: Optional[datetime] = None


class TakeMedicationRequest(BaseModel):
    scheduled_for: Optional[datetime] = None


class VitalCreate(BaseModel):
    blood_pressure: str
    heart_rate: int = Field(ge=20, le=220)
    oxygen: int = Field(ge=50, le=100)
    glucose: int = Field(ge=40, le=500)


class VitalResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    blood_pressure: str
    heart_rate: int
    oxygen: int
    glucose: int
    timestamp: datetime


class HealthInsightResponse(BaseModel):
    status: str
    recommendations: List[str]
    emergency: bool = False


class VitalsSummaryResponse(BaseModel):
    latest: Optional[VitalResponse] = None
    history: List[VitalResponse]
    insights: HealthInsightResponse


class AlertResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    message: str
    created_at: datetime


class SosRequest(BaseModel):
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    location_label: Optional[str] = None


class SosResponse(BaseModel):
    alert: AlertResponse
    emergency_contacts: List[str]


class ElderlySnapshot(BaseModel):
    user: UserResponse
    latest_vital: Optional[VitalResponse] = None
    medication_adherence: int
    missed_medications: int
    recent_alerts: List[AlertResponse]
    insights: HealthInsightResponse


class CaregiverOverviewResponse(BaseModel):
    monitored_users: List[ElderlySnapshot]


TokenResponse.model_rebuild()
