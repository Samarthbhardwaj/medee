from datetime import date, datetime, time, timedelta

from models import Medication, MedicationLog


def combine_schedule(day: date, schedule_time: time) -> datetime:
    return datetime.combine(day, schedule_time)


def build_medication_history(medications: list[Medication], now: datetime | None = None) -> list[dict]:
    now = now or datetime.utcnow()
    entries: list[dict] = []

    for medication in medications:
        log_by_slot = {
            log.scheduled_for.replace(second=0, microsecond=0): log for log in medication.logs
        }
        for offset in range(2, -1, -1):
            day = (now - timedelta(days=offset)).date()
            scheduled_for = combine_schedule(day, medication.schedule_time).replace(second=0, microsecond=0)
            log = log_by_slot.get(scheduled_for)
            if log:
                status = log.status
                taken_at = log.taken_at
            elif scheduled_for < now:
                status = "missed"
                taken_at = None
            else:
                status = "upcoming"
                taken_at = None

            entries.append(
                {
                    "id": f"{medication.id}-{scheduled_for.isoformat()}",
                    "medication_id": medication.id,
                    "medicine_name": medication.medicine_name,
                    "dosage": medication.dosage,
                    "scheduled_for": scheduled_for,
                    "status": status,
                    "taken_at": taken_at,
                }
            )

    entries.sort(key=lambda item: item["scheduled_for"], reverse=True)
    return entries


def calculate_adherence(history: list[dict]) -> tuple[int, int]:
    completed = [item for item in history if item["status"] == "taken"]
    missed = [item for item in history if item["status"] == "missed"]
    total = len(completed) + len(missed)
    adherence = int((len(completed) / total) * 100) if total else 100
    return adherence, len(missed)
