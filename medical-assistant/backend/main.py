from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import Base, SessionLocal, engine
from routes import alerts, auth, caregiver, medications, settings, vitals
from seed import seed_data


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="AI Medical Assistant for Elderly",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(medications.router)
app.include_router(vitals.router)
app.include_router(alerts.router)
app.include_router(caregiver.router)
app.include_router(settings.router)


@app.get("/")
def healthcheck():
    return {
        "message": "AI Medical Assistant API is running",
        "demo_accounts": {
            "elderly": {"email": "elderly@example.com", "password": "password123"},
            "caregiver": {"email": "caregiver@example.com", "password": "password123"},
        },
    }
