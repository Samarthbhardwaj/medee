from typing import List

from models import User


def build_sos_message(user: User, latitude: float | None, longitude: float | None, location_label: str | None) -> str:
    location_parts = []
    if location_label:
        location_parts.append(location_label)
    if latitude is not None and longitude is not None:
        location_parts.append(f"GPS {latitude:.5f}, {longitude:.5f}")
    if user.address:
        location_parts.append(user.address)

    location_text = " | ".join(location_parts) if location_parts else "Location unavailable"
    return f"EMERGENCY SOS from {user.name}. Immediate caregiver attention requested. {location_text}"


def get_emergency_contacts(user: User) -> List[str]:
    contacts = []
    if user.emergency_contact_name and user.emergency_contact_phone:
        contacts.append(f"{user.emergency_contact_name} ({user.emergency_contact_phone})")
    elif user.emergency_contact_phone:
        contacts.append(user.emergency_contact_phone)

    contacts.append("Emergency services: 112")
    return contacts
