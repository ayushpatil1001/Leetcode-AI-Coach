from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from database import DB_MISCONFIGURED_ON_VERCEL, get_db
from models.user import User
from schemas.auth import LoginRequest, RegisterRequest
from utils.auth import create_access_token, hash_password, verify_password

router = APIRouter()


def _check_db_ready():
    if DB_MISCONFIGURED_ON_VERCEL:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Database is not configured on Vercel. "
                "Set DATABASE_URL to your Supabase Transaction Pooler URL (port 6543) and redeploy."
            ),
        )


@router.post("/register")
def register(
    user: RegisterRequest,
    db: Session = Depends(get_db)
):
    _check_db_ready()

    full_name = user.full_name.strip()
    email = user.email.strip().lower()

    if not full_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Full name is required"
        )

    if len(user.password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 6 characters"
        )

    try:
        existing_user = (
            db.query(User)
            .filter(func.lower(User.email) == email)
            .first()
        )
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already exists"
            )

        new_user = User(
            full_name=full_name,
            email=email,
            password_hash=hash_password(user.password)
        )

        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        token = create_access_token({"user_id": new_user.id})
        return {
            "message": "registered",
            "token": token,
            "user": {
                "id": new_user.id,
                "name": new_user.full_name,
                "email": new_user.email,
            },
        }
    except HTTPException:
        raise
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already exists"
        )
    except SQLAlchemyError as exc:
        db.rollback()
        print(f"[AUTH REGISTER DB ERROR] {type(exc).__name__}: {exc}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database error while creating account ({type(exc).__name__}). Check DATABASE_URL in server settings."
        )


@router.post("/login")
def login(
    data: LoginRequest,
    db: Session = Depends(get_db)
):
    _check_db_ready()

    email = data.email.strip().lower()

    try:
        user = (
            db.query(User)
            .filter(func.lower(User.email) == email)
            .first()
        )
    except SQLAlchemyError as exc:
        print(f"[AUTH LOGIN DB ERROR] {type(exc).__name__}: {exc}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database error while signing in ({type(exc).__name__}). Check DATABASE_URL in server settings."
        )

    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )

    token = create_access_token({
        "user_id": user.id
    })

    return {
        "token": token,
        "user": {
            "id": user.id,
            "name": user.full_name,
            "email": user.email
        }
    }
