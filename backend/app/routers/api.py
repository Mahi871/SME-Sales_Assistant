"""Application endpoints. Every route here requires a signed-in user."""
import asyncio
import time
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Body, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..ai import lead_assistant, workflow_assistant
from ..database import get_db
from ..models import ChatMessage, DataSource, Insight, Lead, Opportunity, TalkingPoint, User, utcnow
from ..security import current_user
from .auth import update_profile

router = APIRouter(prefix="/api", dependencies=[Depends(current_user)])


def _get(db: Session, model, item_id, label="Not found"):
    obj = db.get(model, item_id)
    if obj is None:
        raise HTTPException(404, label)
    return obj


def _all(db: Session, model, *order):
    return [r.to_dict() for r in db.scalars(select(model).order_by(*order))]


# ---- Leads --------------------------------------------------------------
@router.get("/leads")
def list_leads(db: Session = Depends(get_db)):
    return _all(db, Lead, Lead.priority_rank)


@router.get("/leads/{lead_id}")
def get_lead(lead_id: str, db: Session = Depends(get_db)):
    return _get(db, Lead, lead_id, "Lead not found").to_dict()


@router.post("/leads", status_code=201)
def create_lead(body: dict = Body(...), db: Session = Depends(get_db), user: User = Depends(current_user)):
    name = str(body.get("companyName", "")).strip()
    if not name:
        raise HTTPException(400, "Company name is required")
    count = len(db.scalars(select(Lead.id)).all())
    lead = Lead(
        id=f"lead-{int(time.time() * 1000)}", company_name=name, industry="Technology", size="Small", location="Berlin",
        intent_level="Medium", status="New", propensity_score=60, priority_rank=count + 1, product_fit="Business Broadband",
        created_by=user.id,
    )
    lead.apply({k: v for k, v in body.items() if v not in (None, "")})
    lead.company_name = name
    db.add(lead)
    db.commit()
    return lead.to_dict()


@router.patch("/leads/{lead_id}")
def update_lead(lead_id: str, body: dict = Body(...), db: Session = Depends(get_db)):
    lead = _get(db, Lead, lead_id, "Lead not found")
    lead.apply(body)
    db.commit()
    return lead.to_dict()


@router.post("/leads/import/salesforce")
def import_salesforce():
    # SIMULATED: no Salesforce connection exists.
    return {"imported": 0, "message": "Salesforce import is simulated in this replica — no CRM is connected."}


# ---- Lead assistant chat (history stored per user) -----------------------
def _history(db: Session, user_id: int, lead_id: str):
    q = select(ChatMessage).where(ChatMessage.user_id == user_id, ChatMessage.lead_id == lead_id).order_by(ChatMessage.id)
    return [m.to_dict() for m in db.scalars(q)]


@router.get("/leads/{lead_id}/chat")
def chat_history(lead_id: str, db: Session = Depends(get_db), user: User = Depends(current_user)):
    _get(db, Lead, lead_id, "Lead not found")
    return _history(db, user.id, lead_id)


@router.post("/leads/{lead_id}/chat")
async def lead_chat(lead_id: str, body: dict = Body(default={}), db: Session = Depends(get_db), user: User = Depends(current_user)):
    lead = _get(db, Lead, lead_id, "Lead not found")
    text = str(body.get("message", "")).strip()
    if not text:
        raise HTTPException(400, "Message is empty")
    db.add(ChatMessage(user_id=user.id, lead_id=lead_id, role="user", content=text))
    await asyncio.sleep(0.6)  # feels like a model "thinking"
    reply = lead_assistant(lead.to_dict(), text)
    db.add(ChatMessage(user_id=user.id, lead_id=lead_id, role="assistant", content=reply))
    db.commit()
    return {"reply": reply, "messages": _history(db, user.id, lead_id)}


@router.delete("/leads/{lead_id}/chat")
def clear_chat(lead_id: str, db: Session = Depends(get_db), user: User = Depends(current_user)):
    for m in db.scalars(select(ChatMessage).where(ChatMessage.user_id == user.id, ChatMessage.lead_id == lead_id)):
        db.delete(m)
    db.commit()
    return {"ok": True}


# ---- Insights / talking points / opportunities --------------------------
@router.get("/insights")
def list_insights(db: Session = Depends(get_db)):
    return _all(db, Insight, Insight.relevance_score.desc())


@router.get("/talking-points")
def list_talking_points(db: Session = Depends(get_db)):
    return _all(db, TalkingPoint, TalkingPoint.created_at.desc(), TalkingPoint.id)


@router.patch("/talking-points/{tp_id}")
def update_talking_point(tp_id: str, body: dict = Body(...), db: Session = Depends(get_db), user: User = Depends(current_user)):
    tp = _get(db, TalkingPoint, tp_id)
    tp.apply(body)
    if body.get("used"):
        tp.used_by = user.id
    db.commit()
    return tp.to_dict()


@router.get("/opportunities")
def list_opportunities(db: Session = Depends(get_db)):
    return _all(db, Opportunity, Opportunity.created_at)


@router.post("/opportunities", status_code=201)
def create_opportunity(body: dict = Body(...), db: Session = Depends(get_db), user: User = Depends(current_user)):
    lead = _get(db, Lead, str(body.get("leadId", "")), "Select a lead")
    prob = max(0, min(100, int(body.get("probability") or 20)))
    opp = Opportunity(
        id=f"opp-{int(time.time() * 1000)}", lead_id=lead.id, company=lead.company_name, contact=lead.contact_name,
        product=str(body.get("product") or "Cloud Infrastructure"), product_category="New",
        value=max(0.0, float(body.get("value") or 0)), probability=prob, stage="Prospecting",
        expected_close=datetime.now(timezone.utc) + timedelta(days=45),
        trigger=str(body.get("trigger") or "Manual entry"),
        priority="High" if prob >= 70 else "Medium" if prob >= 40 else "Low", created_by=user.id,
    )
    db.add(opp)
    db.commit()
    return opp.to_dict()


# ---- Dashboard ----------------------------------------------------------
@router.get("/dashboard/stats")
def dashboard_stats():
    return {
        "leadsInProgress": {"value": 23, "change": "+15%"},
        "qualifiedLeads": {"value": 47, "change": "+9%"},
        "outreachPlans": {"value": 15, "change": "+25%"},
        "conversionRate": {"value": "32%", "change": "+7%"},
    }


@router.post("/assistant/workflow")
def assistant_workflow(body: dict = Body(default={}), db: Session = Depends(get_db)):
    return workflow_assistant(str(body.get("query", "")), _all(db, Lead, Lead.priority_rank))


# ---- Data sources -------------------------------------------------------
@router.get("/data-sources")
def list_data_sources(db: Session = Depends(get_db)):
    _settle_syncs(db)
    return _all(db, DataSource, DataSource.id)


@router.patch("/data-sources/{ds_id}")
def update_data_source(ds_id: str, body: dict = Body(...), db: Session = Depends(get_db)):
    ds = _get(db, DataSource, ds_id)
    ds.apply(body)
    db.commit()
    return ds.to_dict()


SYNC_SECONDS = 2.5  # how long a simulated sync takes


def _settle_syncs(db: Session) -> None:
    """Finish simulated syncs whose time is up.

    Done on read instead of with a background task: serverless functions (Vercel) may
    stop as soon as a response is sent, so a timer started after it would never fire.
    A sync started with the Sync button stamps last_sync with its start time.
    Seeded rows that are "syncing" with an old timestamp are left as they are.
    """
    now = datetime.now(timezone.utc)
    changed = False
    for ds in db.scalars(select(DataSource).where(DataSource.status == "syncing")):
        started = ds.last_sync if ds.last_sync.tzinfo else ds.last_sync.replace(tzinfo=timezone.utc)
        if SYNC_SECONDS <= (now - started).total_seconds() <= 3600:
            ds.status = "connected"
            ds.last_sync = now
            changed = True
    if changed:
        db.commit()


@router.post("/data-sources/{ds_id}/sync")
def sync_data_source(ds_id: str, db: Session = Depends(get_db)):
    # SIMULATED sync: shows "syncing", then "connected" about 2.5 s later.
    ds = _get(db, DataSource, ds_id)
    if not ds.enabled or ds.status in ("error", "disconnected"):
        raise HTTPException(409, f"{ds.name} is not connected")
    ds.status = "syncing"
    ds.last_sync = utcnow()  # start time; _settle_syncs completes it
    db.commit()
    return ds.to_dict()


# ---- Profile activity ---------------------------------------------------
@router.get("/profile/stats")
def profile_stats(db: Session = Depends(get_db), user: User = Depends(current_user)):
    count = lambda q: db.scalar(select(func.count()).select_from(q.subquery())) or 0
    return {
        "leadsCreated": count(select(Lead.id).where(Lead.created_by == user.id)),
        "opportunitiesCreated": count(select(Opportunity.id).where(Opportunity.created_by == user.id)),
        "pitchesUsed": count(select(TalkingPoint.id).where(TalkingPoint.used_by == user.id)),
        "assistantQuestions": count(select(ChatMessage.id).where(ChatMessage.user_id == user.id, ChatMessage.role == "user")),
    }


# ---- Settings (per user) ------------------------------------------------
SECTIONS = {"notifications": "notifications", "ai": "ai", "data": "data", "hub": "hub", "dataSources": "data_sources"}


def _settings(user: User) -> dict:
    s = user.settings
    p = user.to_dict()
    profile = {k: p[k] for k in ("fullName", "email", "phone", "department", "territory", "timezone")}
    return {"profile": profile, "notifications": s.notifications, "ai": s.ai, "data": s.data,
            "hub": s.hub, "dataSources": s.data_sources}


@router.get("/settings")
def get_settings(user: User = Depends(current_user)):
    return _settings(user)


@router.put("/settings/{section}")
def update_settings(section: str, body: dict = Body(...), db: Session = Depends(get_db), user: User = Depends(current_user)):
    if section == "profile":
        update_profile(db, user, body)
    elif section in SECTIONS:
        attr = SECTIONS[section]
        setattr(user.settings, attr, {**(getattr(user.settings, attr) or {}), **body})  # new dict → change is saved
        db.commit()
    else:
        raise HTTPException(404, "Unknown section")
    db.refresh(user)
    return _settings(user)
