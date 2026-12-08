"""
Creates tables and loads the sample data the first time the app starts
(only when the tables are empty — your own data is never overwritten).
"""
import json
from datetime import datetime
from pathlib import Path

from sqlalchemy import select, text
from sqlalchemy.orm import Session

from .config import SEED_DEMO_USER
from .database import IS_SQLITE, Base, SessionLocal, engine
from .models import DataSource, Insight, Lead, Opportunity, TalkingPoint, User, UserSettings
from .opportunities import generate_opportunities
from .security import hash_password

DATA_DIR = Path(__file__).parent / "data"
DEMO_EMAIL = "john.smith@vodafone.com"
DEMO_PASSWORD = "Demo@1234"

DEFAULT_HUB = {
    "role": "Sales Representative", "layout": "Detailed", "style": "Professional",
    "notif": {"Lead Updates": True, "Daily Digest": True, "Urgent Opportunities": True, "Competitor Alerts": False},
    "start": "09:00", "end": "17:00",
}
DEFAULT_DS_SETTINGS = {"autoSync": True, "notifyErrors": True, "frequency": "Hourly", "retention": "365"}


def _load(name: str):
    with open(DATA_DIR / name, encoding="utf-8") as f:
        return json.load(f)


def default_settings_for(user: User) -> UserSettings:
    base = _load("settings.json")
    return UserSettings(
        user=user, notifications=base["notifications"], ai=base["ai"], data=base["data"],
        hub=dict(DEFAULT_HUB), data_sources=dict(DEFAULT_DS_SETTINGS),
    )


def _row(model, item: dict):
    obj = model(id=item["id"])
    obj.apply(item)
    if "createdAt" in item and hasattr(obj, "created_at"):
        obj.created_at = datetime.fromisoformat(item["createdAt"].replace("Z", "+00:00"))
    return obj


def seed(db: Session) -> None:
    if db.scalar(select(Lead.id).limit(1)) is None:
        leads = _load("leads.json")
        db.add_all(_row(Lead, l) for l in leads)
        db.flush()  # leads first — other tables reference them
        db.add_all(_row(Insight, i) for i in _load("insights.json"))
        db.add_all(_row(TalkingPoint, t) for t in _load("talking_points.json"))
        db.add_all(_row(DataSource, d) for d in _load("data_sources.json"))
        db.add_all(_row(Opportunity, o) for o in generate_opportunities(leads))
        db.commit()

    if SEED_DEMO_USER and db.scalar(select(User.id).limit(1)) is None:
        profile = _load("settings.json")["profile"]
        user = User(
            email=DEMO_EMAIL, password_hash=hash_password(DEMO_PASSWORD), full_name=profile["fullName"],
            phone=profile["phone"], department=profile["department"], territory=profile["territory"],
            timezone=profile["timezone"], role="Sales Rep",
        )
        db.add(user)
        db.add(default_settings_for(user))
        db.commit()


# Any constant: identifies this app's "initialising" lock in PostgreSQL.
_INIT_LOCK = 7245_0113


def init_db() -> None:
    if IS_SQLITE:
        Base.metadata.create_all(engine)
        with SessionLocal() as db:
            seed(db)
        return
    # On Vercel several function instances can start at the same moment. A transaction-level
    # advisory lock makes them take turns, so tables are created and sample data is loaded
    # exactly once. It is released automatically at commit (safe behind a PgBouncer pooler).
    with engine.begin() as conn:
        conn.execute(text("SELECT pg_advisory_xact_lock(:key)"), {"key": _INIT_LOCK})
        Base.metadata.create_all(conn)
        with Session(bind=conn, join_transaction_mode="create_savepoint") as db:
            seed(db)
