from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database import get_db
from models.history import HistoryItem
from utils.auth import get_current_user_id

router = APIRouter()

VALID_TYPES = {"coach", "roadmap"}
MAX_HISTORY_ITEMS = 50


def _validate_type(item_type: str) -> str:
    t = (item_type or "").strip().lower()
    if t not in VALID_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid history type. Expected 'coach' or 'roadmap'.",
        )
    return t


def _serialize_item(item: HistoryItem) -> dict[str, Any]:
    payload = dict(item.payload) if isinstance(item.payload, dict) else {}
    return {
        **payload,
        "id": str(item.id),
        "title": item.title,
        "createdAt": item.created_at.isoformat() if item.created_at else None,
    }


class HistoryCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    payload: dict[str, Any] = Field(default_factory=dict)


class HistoryPatchRequest(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=300)
    patch: dict[str, Any] = Field(default_factory=dict)


@router.get("/{item_type}")
def list_history(
    item_type: str,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    t = _validate_type(item_type)
    items = (
        db.query(HistoryItem)
        .filter(
            HistoryItem.user_id == current_user_id,
            HistoryItem.item_type == t,
        )
        .order_by(HistoryItem.created_at.desc(), HistoryItem.id.desc())
        .limit(MAX_HISTORY_ITEMS)
        .all()
    )
    return [_serialize_item(item) for item in items]


@router.post("/{item_type}", status_code=status.HTTP_201_CREATED)
def create_history_item(
    item_type: str,
    body: HistoryCreateRequest,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    t = _validate_type(item_type)
    item = HistoryItem(
        user_id=current_user_id,
        item_type=t,
        title=body.title.strip(),
        payload=body.payload,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return _serialize_item(item)


@router.patch("/{item_type}/{item_id}")
def update_history_item(
    item_type: str,
    item_id: int,
    body: HistoryPatchRequest,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    t = _validate_type(item_type)
    item = (
        db.query(HistoryItem)
        .filter(
            HistoryItem.id == item_id,
            HistoryItem.user_id == current_user_id,
            HistoryItem.item_type == t,
        )
        .first()
    )
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="History item not found",
        )

    if body.title is not None:
        item.title = body.title.strip()

    if body.patch:
        merged = dict(item.payload) if isinstance(item.payload, dict) else {}
        merged.update(body.patch)
        item.payload = merged

    db.commit()
    db.refresh(item)
    return _serialize_item(item)


@router.delete("/{item_type}/{item_id}")
def delete_history_item(
    item_type: str,
    item_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    t = _validate_type(item_type)
    item = (
        db.query(HistoryItem)
        .filter(
            HistoryItem.id == item_id,
            HistoryItem.user_id == current_user_id,
            HistoryItem.item_type == t,
        )
        .first()
    )
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="History item not found",
        )

    db.delete(item)
    db.commit()
    return {"message": "Deleted"}


@router.delete("/{item_type}")
def clear_history(
    item_type: str,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    t = _validate_type(item_type)
    db.query(HistoryItem).filter(
        HistoryItem.user_id == current_user_id,
        HistoryItem.item_type == t,
    ).delete(synchronize_session=False)
    db.commit()
    return {"message": "History cleared"}
