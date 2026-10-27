"""
Database tables.

Shared team data: leads, insights, talking_points, opportunities, data_sources.
Per-user data:    users, user_settings, chat_messages.
"""
import re
from datetime import datetime, timezone

from sqlalchemy import JSON, Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def iso(dt: datetime | None) -> str | None:
    if dt is None:
        return None
    if dt.tzinfo is None:  # SQLite returns naive datetimes; they are stored as UTC
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.isoformat(timespec="milliseconds").replace("+00:00", "Z")


_snake = re.compile(r"(?<!^)(?=[A-Z])")
to_snake = lambda s: _snake.sub("_", s).lower()
to_camel = lambda s: re.sub(r"_([a-z])", lambda m: m.group(1).upper(), s)


class ApiModel:
    """Converts rows to the camelCase JSON the React app expects, and back."""

    HIDDEN: set[str] = set()
    READ_ONLY: set[str] = {"id", "created_at"}

    def to_dict(self) -> dict:
        out = {}
        for col in self.__table__.columns:  # type: ignore[attr-defined]
            if col.name in self.HIDDEN:
                continue
            value = getattr(self, col.name)
            out[to_camel(col.name)] = iso(value) if isinstance(value, datetime) else value
        return out

    def apply(self, data: dict) -> None:
        columns = {c.name: c for c in self.__table__.columns}  # type: ignore[attr-defined]
        for key, value in data.items():
            name = to_snake(key)
            if name in columns and name not in self.READ_ONLY and name not in self.HIDDEN:
                if isinstance(columns[name].type, DateTime) and isinstance(value, str):
                    value = datetime.fromisoformat(value.replace("Z", "+00:00"))
                setattr(self, name, value)


class User(ApiModel, Base):
    __tablename__ = "users"
    HIDDEN = {"password_hash", "failed_attempts", "locked_until"}
    READ_ONLY = {"id", "created_at", "last_login_at", "role"}

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    full_name: Mapped[str] = mapped_column(String(120))
    role: Mapped[str] = mapped_column(String(50), default="Sales Rep")
    phone: Mapped[str] = mapped_column(String(50), default="")
    department: Mapped[str] = mapped_column(String(120), default="SME Sales")
    territory: Mapped[str] = mapped_column(String(120), default="")
    timezone: Mapped[str] = mapped_column(String(64), default="Europe/Berlin")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    failed_attempts: Mapped[int] = mapped_column(Integer, default=0)
    locked_until: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    settings: Mapped["UserSettings"] = relationship(back_populates="user", cascade="all, delete-orphan", uselist=False)

    @property
    def initials(self) -> str:
        parts = [p for p in self.full_name.split() if p]
        return "".join(p[0] for p in parts[:2]).upper() or "?"

    def to_dict(self) -> dict:
        d = super().to_dict()
        d["initials"] = self.initials
        return d


class UserSettings(Base):
    __tablename__ = "user_settings"

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    notifications: Mapped[dict] = mapped_column(JSON, default=dict)
    ai: Mapped[dict] = mapped_column(JSON, default=dict)
    data: Mapped[dict] = mapped_column(JSON, default=dict)
    hub: Mapped[dict] = mapped_column(JSON, default=dict)            # Personalized Hub preferences
    data_sources: Mapped[dict] = mapped_column(JSON, default=dict)   # Data Source global settings

    user: Mapped[User] = relationship(back_populates="settings")


class Lead(ApiModel, Base):
    __tablename__ = "leads"

    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    company_name: Mapped[str] = mapped_column(String(200), index=True)
    industry: Mapped[str] = mapped_column(String(80))
    size: Mapped[str] = mapped_column(String(20))
    location: Mapped[str] = mapped_column(String(200))
    intent_level: Mapped[str] = mapped_column(String(20))
    status: Mapped[str] = mapped_column(String(30))
    propensity_score: Mapped[int] = mapped_column(Integer)
    priority_rank: Mapped[int] = mapped_column(Integer)
    product_fit: Mapped[str] = mapped_column(String(120))
    contact_name: Mapped[str] = mapped_column(String(120), default="")
    contact_title: Mapped[str] = mapped_column(String(120), default="")
    email: Mapped[str] = mapped_column(String(255), default="")
    phone: Mapped[str] = mapped_column(String(50), default="")
    website: Mapped[str] = mapped_column(String(255), default="")
    description: Mapped[str] = mapped_column(Text, default="")
    employees: Mapped[int | None] = mapped_column(Integer, nullable=True)
    revenue: Mapped[str | None] = mapped_column(String(50), nullable=True)
    created_by: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class Insight(ApiModel, Base):
    __tablename__ = "insights"

    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    type: Mapped[str] = mapped_column(String(50))
    lead_id: Mapped[str | None] = mapped_column(ForeignKey("leads.id", ondelete="SET NULL"), nullable=True)
    company_name: Mapped[str] = mapped_column(String(200))
    relevance_score: Mapped[int] = mapped_column(Integer)
    actionable: Mapped[bool] = mapped_column(Boolean, default=True)
    date: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    icon: Mapped[str] = mapped_column(String(16))
    source: Mapped[str] = mapped_column(String(120))


class TalkingPoint(ApiModel, Base):
    __tablename__ = "talking_points"

    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    type: Mapped[str] = mapped_column(String(30))
    title: Mapped[str] = mapped_column(String(255))
    content: Mapped[str] = mapped_column(Text)
    lead_id: Mapped[str] = mapped_column(ForeignKey("leads.id", ondelete="CASCADE"))
    company_name: Mapped[str] = mapped_column(String(200))
    contact_name: Mapped[str] = mapped_column(String(120))
    rating: Mapped[int | None] = mapped_column(Integer, nullable=True)
    used: Mapped[bool] = mapped_column(Boolean, default=False)
    used_by: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class Opportunity(ApiModel, Base):
    __tablename__ = "opportunities"

    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    lead_id: Mapped[str] = mapped_column(ForeignKey("leads.id", ondelete="CASCADE"))
    company: Mapped[str] = mapped_column(String(200))
    contact: Mapped[str] = mapped_column(String(120))
    product: Mapped[str] = mapped_column(String(120))
    product_category: Mapped[str] = mapped_column(String(120))
    value: Mapped[float] = mapped_column(Float)
    probability: Mapped[int] = mapped_column(Integer)
    stage: Mapped[str] = mapped_column(String(30))
    expected_close: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    trigger: Mapped[str] = mapped_column(String(255))
    priority: Mapped[str] = mapped_column(String(20))
    created_by: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class DataSource(ApiModel, Base):
    __tablename__ = "data_sources"

    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    icon: Mapped[str] = mapped_column(String(20))
    status: Mapped[str] = mapped_column(String(20))
    type: Mapped[str] = mapped_column(String(30))
    description: Mapped[str] = mapped_column(String(255))
    quality: Mapped[int] = mapped_column(Integer)
    records: Mapped[int] = mapped_column(Integer)
    frequency: Mapped[str] = mapped_column(String(20))
    data_types: Mapped[list] = mapped_column(JSON, default=list)
    enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    last_sync: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class ChatMessage(ApiModel, Base):
    """Lead-assistant conversation history, private to each user."""
    __tablename__ = "chat_messages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    lead_id: Mapped[str] = mapped_column(ForeignKey("leads.id", ondelete="CASCADE"), index=True)
    role: Mapped[str] = mapped_column(String(20))
    content: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
