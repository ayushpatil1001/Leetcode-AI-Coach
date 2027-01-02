import os
from urllib.parse import parse_qs, urlencode, urlparse, urlunparse

from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy.pool import NullPool

load_dotenv()


def _normalize_database_url(raw_url: str) -> tuple[str, bool, bool]:
    """
    Normalize Postgres URLs for SQLAlchemy 2 + psycopg v3 and Supabase poolers.
    Returns (url, is_postgres, is_pooled).
    """
    url = (raw_url or "").strip()
    if len(url) >= 2 and (
        (url[0] == '"' and url[-1] == '"')
        or (url[0] == "'" and url[-1] == "'")
        or (url[0] == "<" and url[-1] == ">")
    ):
        url = url[1:-1].strip()

    if not url:
        return "sqlite:///./leetcode_coach.db", False, False

    if url.startswith("sqlite"):
        return url, False, False

    if url.startswith("postgres://"):
        url = "postgresql+psycopg://" + url[len("postgres://"):]
    elif url.startswith("postgresql://"):
        url = "postgresql+psycopg://" + url[len("postgresql://"):]

    parsed = urlparse(url)
    host = (parsed.hostname or "").lower()
    is_pooled = "pooler.supabase.com" in host or parsed.port == 6543

    # Enforce TLS for remote Postgres (Supabase requires SSL)
    if host not in ("localhost", "127.0.0.1", "::1"):
        qs = parse_qs(parsed.query, keep_blank_values=True)
        if "sslmode" not in qs:
            qs["sslmode"] = ["require"]
            url = urlunparse(parsed._replace(query=urlencode(qs, doseq=True)))

    return url, True, is_pooled


DATABASE_URL, IS_POSTGRES, IS_POOLED = _normalize_database_url(
    os.getenv("DATABASE_URL", "")
)
IS_VERCEL = bool(os.getenv("VERCEL"))
DB_MISCONFIGURED_ON_VERCEL = IS_VERCEL and not IS_POSTGRES

if DB_MISCONFIGURED_ON_VERCEL:
    print(
        "[DB ERROR] DATABASE_URL is missing or points to SQLite on Vercel. "
        "Set your Supabase Transaction Pooler URL (port 6543) in Vercel Environment Variables."
    )

if IS_POSTGRES:
    connect_args = {"connect_timeout": 10}
    if IS_POOLED:
        connect_args["prepare_threshold"] = None
    engine_kwargs = {
        "connect_args": connect_args,
        "pool_pre_ping": True,
        "pool_recycle": 300,
    }
    if IS_VERCEL or IS_POOLED:
        # Serverless functions and PgBouncer transaction poolers should not retain idle pools
        engine_kwargs["poolclass"] = NullPool
    else:
        engine_kwargs["pool_size"] = 5
        engine_kwargs["max_overflow"] = 5
    engine = create_engine(DATABASE_URL, **engine_kwargs)
else:
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False},
    )

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

Base = declarative_base()


def check_db_status() -> dict:
    """Return non-sensitive database health info (no URLs, hosts, or credentials)."""
    status = {
        "db_type": "postgres" if IS_POSTGRES else "sqlite",
        "is_pooled": IS_POOLED,
        "db_connected": False,
    }
    if DB_MISCONFIGURED_ON_VERCEL:
        status["error"] = "DATABASE_URL is missing or set to SQLite on Vercel"
        return status
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        status["db_connected"] = True
    except Exception as exc:
        status["error"] = type(exc).__name__
        print(f"[DB HEALTH ERROR] {type(exc).__name__}: {exc}")
    return status


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
