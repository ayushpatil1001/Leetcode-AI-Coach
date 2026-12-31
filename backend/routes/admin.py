import hmac
import os
from collections import defaultdict

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, EmailStr
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from database import get_db
from models.history import HistoryItem
from models.user import User
from utils.auth import (
    create_admin_token,
    get_current_admin,
    verify_password,
)

router = APIRouter()


class AdminLoginRequest(BaseModel):
    email: EmailStr
    password: str


def _get_admin_env() -> tuple[str, str, str]:
    email = (os.getenv("ADMIN_EMAIL") or "").strip().lower()
    password_hash = (os.getenv("ADMIN_PASSWORD_HASH") or "").strip()
    password_plain = os.getenv("ADMIN_PASSWORD") or ""
    return email, password_hash, password_plain


@router.post("/login")
def admin_login(data: AdminLoginRequest):
    admin_email, password_hash, password_plain = _get_admin_env()

    if not admin_email or (not password_hash and not password_plain):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Admin credentials are not configured on the server. "
                "Set ADMIN_EMAIL and ADMIN_PASSWORD_HASH (or ADMIN_PASSWORD) in backend/.env."
            ),
        )

    email_ok = hmac.compare_digest(data.email.strip().lower(), admin_email)

    if password_hash:
        password_ok = verify_password(data.password, password_hash)
    else:
        password_ok = hmac.compare_digest(data.password, password_plain)

    if not (email_ok and password_ok):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin credentials",
        )

    token = create_admin_token(admin_email)
    return {
        "token": token,
        "admin": {
            "email": admin_email,
            "role": "admin",
        },
    }


@router.get("/me")
def admin_me(admin_email: str = Depends(get_current_admin)):
    return {
        "email": admin_email,
        "role": "admin",
    }


@router.get("/users")
def list_registered_users(
    search: str | None = Query(default=None, max_length=120),
    db: Session = Depends(get_db),
    admin_email: str = Depends(get_current_admin),
):
    query = db.query(User)

    term = (search or "").strip()
    if term:
        pattern = f"%{term}%"
        query = query.filter(
            or_(
                User.full_name.ilike(pattern),
                User.email.ilike(pattern),
                User.leetcode_username.ilike(pattern),
                User.github_username.ilike(pattern),
                User.university.ilike(pattern),
                User.location.ilike(pattern),
            )
        )

    users = query.order_by(User.created_at.desc(), User.id.desc()).all()

    # Single aggregate query for history counts (no N+1)
    counts_rows = (
        db.query(
            HistoryItem.user_id,
            HistoryItem.item_type,
            func.count(HistoryItem.id),
        )
        .group_by(HistoryItem.user_id, HistoryItem.item_type)
        .all()
    )
    history_counts: dict[int, dict[str, int]] = defaultdict(
        lambda: {"coach": 0, "roadmap": 0}
    )
    for uid, item_type, count in counts_rows:
        if item_type in ("coach", "roadmap"):
            history_counts[uid][item_type] = int(count)

    # Global stats (always reflect full database, not filtered search)
    total_users = db.query(func.count(User.id)).scalar() or 0
    leetcode_linked = (
        db.query(func.count(User.id))
        .filter(User.leetcode_username.isnot(None), User.leetcode_username != "")
        .scalar()
        or 0
    )
    total_coach = sum(v["coach"] for v in history_counts.values())
    total_roadmaps = sum(v["roadmap"] for v in history_counts.values())

    serialized = [
        {
            "id": u.id,
            "full_name": u.full_name,
            "email": u.email,
            "avatar_url": u.avatar_url,
            "headline": u.headline,
            "bio": u.bio,
            "phone": u.phone,
            "location": u.location,
            "university": u.university,
            "degree": u.degree,
            "graduation_year": u.graduation_year,
            "github_username": u.github_username,
            "leetcode_username": u.leetcode_username,
            "linkedin_url": u.linkedin_url,
            "portfolio_url": u.portfolio_url,
            "skills": u.skills,
            "interests": u.interests,
            "created_at": u.created_at.isoformat() if u.created_at else None,
            "updated_at": u.updated_at.isoformat() if u.updated_at else None,
            "coach_history_count": history_counts[u.id]["coach"],
            "roadmap_history_count": history_counts[u.id]["roadmap"],
        }
        for u in users
    ]

    return {
        "stats": {
            "total_users": int(total_users),
            "leetcode_linked": int(leetcode_linked),
            "total_coach_solutions": int(total_coach),
            "total_roadmaps": int(total_roadmaps),
        },
        "users": serialized,
    }
