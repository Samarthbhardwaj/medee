from datetime import datetime, time, timedelta

from auth.security import hash_password
from models import Alert, Medication, MedicationLog, User, Vital


DEMO_USERS = [
    {
        "name": "Mary Thomas",
        "email": "elderly@example.com",
        "password": "password123",
        "role": "elderly",
        "emergency_contact_name": "Anna Thomas",
        "emergency_contact_phone": "+1-555-0101",
        "address": "12 Rose Avenue, Springfield",
    },
    {
        "name": "Anna Thomas",
        "email": "caregiver@example.com",
        "password": "password123",
        "role": "caregiver",
    },
]


def seed_data(db):
    if db.query(User).count() > 0:
        return

    users = []
    for item in DEMO_USERS:
        user = User(
            name=item["name"],
            email=item["email"],
            password=hash_password(item["password"]),
            role=item["role"],
            emergency_contact_name=item.get("emergency_contact_name"),
            emergency_contact_phone=item.get("emergency_contact_phone"),
            address=item.get("address"),
            enable_medication_notifications=True,
            enable_voice_prompts=item["role"] == "elderly",
        )
        db.add(user)
        users.append(user)

    db.commit()
    elderly = next(user for user in users if user.role == "elderly")

    medications = [
        Medication(user_id=elderly.id, medicine_name="Amlodipine", dosage="5 mg", schedule_time=time(8, 0)),
        Medication(user_id=elderly.id, medicine_name="Metformin", dosage="500 mg", schedule_time=time(20, 0)),
    ]
    db.add_all(medications)
    db.commit()
    for medication in medications:
        db.refresh(medication)

    vitals = [
        Vital(
            user_id=elderly.id,
            blood_pressure="138/86",
            heart_rate=78,
            oxygen=96,
            glucose=128,
            timestamp=datetime.utcnow() - timedelta(days=2),
        ),
        Vital(
            user_id=elderly.id,
            blood_pressure="145/92",
            heart_rate=88,
            oxygen=93,
            glucose=170,
            timestamp=datetime.utcnow() - timedelta(days=1),
        ),
        Vital(
            user_id=elderly.id,
            blood_pressure="142/90",
            heart_rate=82,
            oxygen=95,
            glucose=160,
            timestamp=datetime.utcnow(),
        ),
    ]
    db.add_all(vitals)

    db.add_all(
        [
            MedicationLog(
                medication_id=medications[0].id,
                user_id=elderly.id,
                status="taken",
                scheduled_for=datetime.combine(datetime.utcnow().date() - timedelta(days=1), medications[0].schedule_time),
                taken_at=datetime.utcnow() - timedelta(days=1, hours=-1),
            ),
            MedicationLog(
                medication_id=medications[1].id,
                user_id=elderly.id,
                status="missed",
                scheduled_for=datetime.combine(datetime.utcnow().date() - timedelta(days=1), medications[1].schedule_time),
                taken_at=None,
            ),
        ]
    )

    db.add(
        Alert(
            user_id=elderly.id,
            message="Missed Metformin reminder yesterday evening. Caregiver follow-up suggested.",
        )
    )
    db.commit()
