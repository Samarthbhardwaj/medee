# AI Medical Assistant for Elderly

A full-stack healthcare companion web app designed for elderly users and caregivers. It includes medication reminders, vital tracking, emergency SOS alerts, a caregiver monitoring dashboard, and a rule-based AI recommendation engine.

## Stack

- Frontend: React, Vite, Tailwind CSS, Axios, Chart.js
- Backend: FastAPI, SQLAlchemy, Pydantic, JWT auth
- Database: SQLite for simple local development
- AI: Rule-based health insight module

## Project structure

```text
medical-assistant/
  backend/
  frontend/
  README.md
```

## Features

- Elderly-friendly UI with large text, high contrast, and simple navigation
- JWT authentication with elderly user and caregiver roles
- Medication management with reminder schedule and adherence history
- Health monitoring for blood pressure, heart rate, oxygen, and glucose
- Rule-based AI health insight module
- Emergency SOS alert flow with location sharing support
- Caregiver dashboard for monitoring elderly users and alerts
- Notification simulation for medication reminders
- Seeded demo accounts and sample data

## Demo accounts

- Elderly user: `elderly@example.com` / `password123`
- Caregiver: `caregiver@example.com` / `password123`

## Local development

### Backend

```bash
cd backend
pip install -r requirements.txt
copy .env.example .env
uvicorn main:app --reload
```

Notes:
- The API runs on `http://localhost:8000`.
- The SQLite database file is created automatically as `backend/medical_assistant.db` on first startup.
- The FastAPI entry point is `backend/main.py` with `app = FastAPI(...)`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

- The frontend runs on `http://localhost:5173`.
- The frontend API base URL is `http://localhost:8000`.
- Create `frontend/.env` from `frontend/.env.example` if you need to override the default API URL.

## Folder structure

```text
medical-assistant/
  backend/
    main.py
    database.py
    models.py
    schemas.py
    requirements.txt
    .env.example
    routes/
    auth/
    services/
  frontend/
    package.json
    .env.example
    src/
  README.md
```

## Modified files

- `backend/auth/security.py`
- `backend/main.py`
- `backend/requirements.txt`
- `backend/.env.example`
- `backend/.env`
- `frontend/.env.example`
- `frontend/.env`
- `README.md`

## Main API routes

### Authentication
- `POST /auth/signup`
- `POST /auth/login`
- `GET /auth/me`

### Medications
- `GET /medications`
- `POST /medications`
- `GET /medications/history`
- `POST /medications/{medication_id}/take`

### Vitals
- `GET /vitals`
- `POST /vitals`
- `GET /vitals/summary`

### Alerts and SOS
- `GET /alerts`
- `POST /alerts/sos`

### Caregiver
- `GET /caregiver/overview`
- `GET /caregiver/users/{user_id}`

### Settings
- `GET /settings`
- `PUT /settings`

## AI health recommendation logic

The backend evaluates the latest vital readings using simple healthcare rules:

- High blood pressure: recommend reducing salt and consulting a clinician
- High or low glucose: recommend diet review or fast-acting carbohydrate
- Low oxygen: advise rest or emergency escalation depending on severity
- High or low heart rate: advise rest and caregiver follow-up

Critical oxygen readings automatically create an alert entry.

## Dummy data

On first startup, the backend seeds:

- 1 elderly demo user
- 1 caregiver demo user
- 2 medications
- 3 vital records
- Medication adherence history
- 1 alert record

## Notes for extension

- Speech-to-text and text-to-speech controls are included as UI placeholders
- Caregiver monitoring currently shows all elderly users in the system
- Medication reminder notifications are simulated in the frontend using browser notifications

## Verification

- Backend start command: `cd backend && uvicorn main:app --reload`
- Frontend start command: `cd frontend && npm install && npm run dev`
- Frontend connects to the backend at `http://localhost:8000`
- Database initialization is automatic through SQLAlchemy startup and seed logic
