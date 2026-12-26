from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import get_db
from models.user import User
from utils.auth import get_current_user_id

router = APIRouter()


class ProfileUpdate(BaseModel):
    headline: str | None = None
    bio: str | None = None
    phone: str | None = None
    location: str | None = None
    university: str | None = None
    degree: str | None = None
    graduation_year: str | None = None
    github_username: str | None = None
    leetcode_username: str | None = None
    linkedin_url: str | None = None
    portfolio_url: str | None = None
    skills: str | None = None
    interests: str | None = None
    avatar_url: str | None = None
    banner_url: str | None = None


def _serialize_user(user: User) -> dict:
    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "avatar_url": user.avatar_url,
        "banner_url": user.banner_url,
        "headline": user.headline,
        "bio": user.bio,
        "phone": user.phone,
        "location": user.location,
        "university": user.university,
        "degree": user.degree,
        "graduation_year": user.graduation_year,
        "github_username": user.github_username,
        "leetcode_username": user.leetcode_username,
        "linkedin_url": user.linkedin_url,
        "portfolio_url": user.portfolio_url,
        "skills": user.skills,
        "interests": user.interests,
    }


def _authorize_user(user_id: int, current_user_id: int):
    if user_id != current_user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this profile"
        )


@router.get("/{user_id}")
def get_profile(
    user_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    _authorize_user(user_id, current_user_id)

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return _serialize_user(user)


@router.put("/{user_id}")
def update_profile(
    user_id: int,
    profile: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    _authorize_user(user_id, current_user_id)

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    updates = profile.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(user, field, value)

    db.commit()
    db.refresh(user)

    return {
        "message": "Profile updated successfully",
        "profile": _serialize_user(user),
    }


@router.delete("/{user_id}")
def delete_profile(
    user_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    _authorize_user(user_id, current_user_id)

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    db.delete(user)
    db.commit()

    return {
        "message": "User deleted successfully"
    }