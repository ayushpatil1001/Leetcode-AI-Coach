from sqlalchemy import BigInteger, Column, DateTime, Integer, String, Text, func

from database import Base

IDType = BigInteger().with_variant(Integer, "sqlite")


class User(Base):

    __tablename__ = "users"

    id = Column(
        IDType,
        primary_key=True,
        index=True,
    )

    full_name = Column(
        String,
        nullable=False,
    )

    email = Column(
        String,
        unique=True,
        nullable=False,
    )

    password_hash = Column(
        String,
        nullable=False,
    )

    # =====================
    # Profile Information
    # =====================

    avatar_url = Column(
        String,
        nullable=True,
    )

    banner_url = Column(
        String,
        nullable=True,
    )

    headline = Column(
        String,
        nullable=True,
    )

    bio = Column(
        Text,
        nullable=True,
    )

    phone = Column(
        String,
        nullable=True,
    )

    location = Column(
        String,
        nullable=True,
    )

    university = Column(
        String,
        nullable=True,
    )

    degree = Column(
        String,
        nullable=True,
    )

    graduation_year = Column(
        String,
        nullable=True,
    )

    github_username = Column(
        String,
        nullable=True,
    )

    leetcode_username = Column(
        String,
        nullable=True,
    )

    linkedin_url = Column(
        String,
        nullable=True,
    )

    portfolio_url = Column(
        String,
        nullable=True,
    )

    skills = Column(
        Text,
        nullable=True,
    )

    interests = Column(
        Text,
        nullable=True,
    )

    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )
