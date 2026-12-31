"""
One-time helper script to copy users from local SQLite (leetcode_coach.db / leetcode_ai.db)
into the Postgres database configured by DATABASE_URL in backend/.env.

Usage (from backend/ directory with venv activated):
    python migrate_sqlite_to_supabase.py
"""

import os
import sqlite3

from dotenv import load_dotenv
from sqlalchemy import text

load_dotenv()

from database import IS_POSTGRES, SessionLocal, engine
from models.user import User

USER_COLUMNS = [
    "id",
    "full_name",
    "email",
    "password_hash",
    "avatar_url",
    "banner_url",
    "headline",
    "bio",
    "phone",
    "location",
    "university",
    "degree",
    "graduation_year",
    "github_username",
    "leetcode_username",
    "linkedin_url",
    "portfolio_url",
    "skills",
    "interests",
]


def main():
    if not IS_POSTGRES:
        raise SystemExit(
            "DATABASE_URL is not pointing to Postgres. "
            "Set your Supabase Postgres connection string in backend/.env first."
        )

    sqlite_path = next(
        (p for p in ("leetcode_coach.db", "leetcode_ai.db") if os.path.exists(p)),
        None,
    )
    if not sqlite_path:
        print("No local SQLite database file found. Nothing to migrate.")
        return

    src = sqlite3.connect(sqlite_path)
    src.row_factory = sqlite3.Row
    rows = src.execute("SELECT * FROM users").fetchall()
    src.close()

    if not rows:
        print(f"No user rows found in {sqlite_path}. Nothing to migrate.")
        return

    db = SessionLocal()
    inserted = 0
    skipped = 0
    try:
        for row in rows:
            row_dict = dict(row)
            email = row_dict.get("email")
            exists = db.query(User).filter(User.email == email).first()
            if exists:
                skipped += 1
                continue

            data = {col: row_dict.get(col) for col in USER_COLUMNS if col in row_dict}
            # Preserve existing id only if unused in Postgres
            if data.get("id") is not None:
                id_taken = db.query(User).filter(User.id == data["id"]).first()
                if id_taken:
                    data.pop("id")

            db.add(User(**data))
            inserted += 1

        db.commit()

        # Sync the Postgres identity sequence so future inserts don't collide
        with engine.begin() as conn:
            conn.execute(
                text(
                    "SELECT setval("
                    "  pg_get_serial_sequence('public.users', 'id'),"
                    "  COALESCE((SELECT MAX(id) FROM public.users), 1),"
                    "  EXISTS(SELECT 1 FROM public.users)"
                    ");"
                )
            )

        print(f"Migration complete from {sqlite_path}: inserted={inserted}, skipped={skipped}.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
