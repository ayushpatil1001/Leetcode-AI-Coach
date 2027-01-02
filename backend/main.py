import os
from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

# Database
from database import Base, DB_MISCONFIGURED_ON_VERCEL, check_db_status, engine

# Models (important for table creation)
from models.user import User
from models.history import HistoryItem

# Routers
from routes.roadmap import router as roadmap_router
from routes.coach import router as coach_router
from routes.auth import router as auth_router
from routes.profile import router as profile_router
from routes.upload import router as upload_router
from routes.leetcode import router as leetcode_router
from routes.leetcode_graph import router as graph_router
from routes.dashboard import router as dashboard_router
from routes.history import router as history_router
from routes.admin import router as admin_router

# Ensure uploads directory exists (fall back to /tmp on read-only serverless filesystems)
UPLOAD_DIR = "/tmp/uploads" if os.getenv("VERCEL") else "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Create tables safely (never crash cold start on transient DB errors)
if not DB_MISCONFIGURED_ON_VERCEL:
    try:
        Base.metadata.create_all(bind=engine)
    except Exception as exc:
        print(f"[DB INIT WARNING] create_all skipped due to {type(exc).__name__}: {exc}")

app = FastAPI(
    title="LeetCode AI Coach",
    version="1.0.0",
    description="AI-powered LeetCode learning platform"
)

app.mount(
    "/uploads",
    StaticFiles(directory=UPLOAD_DIR),
    name="uploads"
)


# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # React/Vite
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Authentication Routes
app.include_router(
    auth_router,
    prefix="/api/auth",
    tags=["Authentication"]
)

# AI Coach Routes
app.include_router(
    coach_router,
    prefix="/api",
    tags=["Coach"]
)

# Roadmap Routes
app.include_router(
    roadmap_router,
    prefix="/api",
    tags=["Roadmap"]
)

app.include_router(
    profile_router,
    prefix="/api/profile",
    tags=["Profile"]
)

app.include_router(
    upload_router,
    prefix="/api/upload",
    tags=["Upload"]
)

app.include_router(
    leetcode_router,
    prefix="/api/leetcode",
    tags=["LeetCode"]
)

app.include_router(
    graph_router,
    prefix="/api/graphql",
    tags=["GraphQL"]
)

app.include_router(
    dashboard_router,
    prefix="/api/dashboard",
    tags=["Dashboard"]
)

app.include_router(
    history_router,
    prefix="/api/history",
    tags=["History"]
)

app.include_router(
    admin_router,
    prefix="/api/admin",
    tags=["Admin"]
)


@app.get("/")
def home():
    return {
        "message": "LeetCode AI Coach API Running",
        "version": "1.0.0",
        "status": "online"
    }


@app.get("/health")
@app.get("/api/health")
def health_check():
    db_status = check_db_status()
    return {
        "status": "healthy" if db_status["db_connected"] else "degraded",
        **db_status,
    }
