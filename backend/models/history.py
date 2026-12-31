from sqlalchemy import (
    BigInteger,
    CheckConstraint,
    Column,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    JSON,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB

from database import Base

IDType = BigInteger().with_variant(Integer, "sqlite")
PayloadType = JSON().with_variant(JSONB, "postgresql")


class HistoryItem(Base):
    __tablename__ = "history_items"
    __table_args__ = (
        CheckConstraint(
            "item_type IN ('coach', 'roadmap')",
            name="history_items_item_type_check",
        ),
        Index(
            "idx_history_items_user_type_created",
            "user_id",
            "item_type",
            "created_at",
        ),
    )

    id = Column(IDType, primary_key=True)
    user_id = Column(
        IDType,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    item_type = Column(Text, nullable=False)
    title = Column(Text, nullable=False)
    payload = Column(PayloadType, nullable=False, default=dict)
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
