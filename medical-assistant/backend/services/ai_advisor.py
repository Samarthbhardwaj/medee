from typing import Dict, List


CRITICAL_OXYGEN_LEVEL = 90
LOW_OXYGEN_LEVEL = 94
HIGH_GLUCOSE_LEVEL = 180
LOW_GLUCOSE_LEVEL = 70
HIGH_HEART_RATE = 110
LOW_HEART_RATE = 50
HIGH_SYSTOLIC = 140
HIGH_DIASTOLIC = 90


def _parse_blood_pressure(value: str) -> tuple[int, int] | tuple[None, None]:
    try:
        systolic, diastolic = value.split("/")
        return int(systolic.strip()), int(diastolic.strip())
    except (ValueError, AttributeError):
        return None, None


def analyze_vitals(vitals: Dict[str, int | str]) -> Dict[str, List[str] | bool | str]:
    recommendations: List[str] = []
    emergency = False
    status = "stable"

    systolic, diastolic = _parse_blood_pressure(str(vitals.get("blood_pressure", "")))
    heart_rate = int(vitals.get("heart_rate", 0))
    oxygen = int(vitals.get("oxygen", 0))
    glucose = int(vitals.get("glucose", 0))

    if systolic and diastolic and (systolic >= HIGH_SYSTOLIC or diastolic >= HIGH_DIASTOLIC):
        status = "attention"
        recommendations.append("Blood pressure is elevated. Reduce salt intake, hydrate, and contact your doctor if this persists.")

    if heart_rate >= HIGH_HEART_RATE:
        status = "attention"
        recommendations.append("Heart rate is above the usual range. Rest for 10 minutes and recheck.")
    elif heart_rate <= LOW_HEART_RATE:
        status = "attention"
        recommendations.append("Heart rate is low. Sit down, avoid standing quickly, and contact your caregiver.")

    if glucose >= HIGH_GLUCOSE_LEVEL:
        status = "attention"
        recommendations.append("Glucose is high. Review meal choices, follow your plan, and consult a clinician if repeated.")
    elif glucose <= LOW_GLUCOSE_LEVEL:
        status = "attention"
        recommendations.append("Glucose is low. Take a fast-acting carbohydrate and recheck soon.")

    if oxygen <= CRITICAL_OXYGEN_LEVEL:
        status = "critical"
        emergency = True
        recommendations.append("Oxygen is critically low. Seek emergency help now and use the SOS button.")
    elif oxygen <= LOW_OXYGEN_LEVEL:
        status = "attention"
        recommendations.append("Oxygen is lower than expected. Sit upright, breathe slowly, and monitor closely.")

    if not recommendations:
        recommendations.append("Vitals look stable. Keep following medications, hydration, and light daily movement.")

    return {
        "status": status,
        "recommendations": recommendations,
        "emergency": emergency,
    }
