"""Sign up, sign in, sign out, current user, profile and password."""
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Body, Depends, HTTPException, Response
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..config import LOCKOUT_MINUTES, MAX_FAILED_LOGINS
from ..database import get_db
from ..models import User
from ..security import (
    EMAIL_RE, clear_session_cookie, create_token, current_user, hash_password,
    password_problem, set_session_cookie, verify_password,
)
from ..seed import default_settings_for

router = APIRouter(prefix="/api/auth", tags=["auth"])
PROFILE_FIELDS = {"fullName", "email", "phone", "department", "territory", "timezone"}


def _aware(dt: datetime | None) -> datetime | None:
    return dt.replace(tzinfo=timezone.utc) if dt is not None and dt.tzinfo is None else dt


def _find_by_email(db: Session, email: str) -> User | None:
    return db.scalar(select(User).where(func.lower(User.email) == email.strip().lower()))


@router.post("/register", status_code=201)
def register(response: Response, body: dict = Body(...), db: Session = Depends(get_db)):
    full_name = str(body.get("fullName", "")).strip()
    email = str(body.get("email", "")).strip().lower()
    password = str(body.get("password", ""))
    if not full_name:
        raise HTTPException(400, "Full name is required")
    if not EMAIL_RE.match(email):
        raise HTTPException(400, "Enter a valid email address")
    if problem := password_problem(password):
        raise HTTPException(400, problem)
    if _find_by_email(db, email):
        raise HTTPException(409, "An account with this email already exists")

    user = User(email=email, password_hash=hash_password(password), full_name=full_name,
                territory=str(body.get("territory", "")).strip(), last_login_at=datetime.now(timezone.utc))
    db.add(user)
    db.add(default_settings_for(user))
    db.commit()
    set_session_cookie(response, create_token(user))
    return user.to_dict()


@router.post("/login")
def login(response: Response, body: dict = Body(...), db: Session = Depends(get_db)):
    email = str(body.get("email", "")).strip()
    password = str(body.get("password", ""))
    user = _find_by_email(db, email)
    now = datetime.now(timezone.utc)

    if user and _aware(user.locked_until) and _aware(user.locked_until) > now:
        minutes = int((_aware(user.locked_until) - now).total_seconds() // 60) + 1
        raise HTTPException(423, f"Too many failed attempts. Try again in {minutes} minute{'s' if minutes > 1 else ''}.")

    if not user or not verify_password(password, user.password_hash):
        if user:
            user.failed_attempts += 1
            if user.failed_attempts >= MAX_FAILED_LOGINS:
                user.locked_until = now + timedelta(minutes=LOCKOUT_MINUTES)
                user.failed_attempts = 0
            db.commit()
        raise HTTPException(401, "Invalid email or password")

    user.failed_attempts = 0
    user.locked_until = None
    user.last_login_at = now
    db.commit()
    set_session_cookie(response, create_token(user))
    return user.to_dict()


@router.post("/logout")
def logout(response: Response):
    clear_session_cookie(response)
    return {"ok": True}


@router.get("/me")
def me(user: User = Depends(current_user)):
    return user.to_dict()


def update_profile(db: Session, user: User, body: dict) -> User:
    data = {k: v for k, v in body.items() if k in PROFILE_FIELDS}
    if "fullName" in data and not str(data["fullName"]).strip():
        raise HTTPException(400, "Full name is required")
    if "email" in data:
        email = str(data["email"]).strip().lower()
        if not EMAIL_RE.match(email):
            raise HTTPException(400, "Enter a valid email address")
        other = _find_by_email(db, email)
        if other and other.id != user.id:
            raise HTTPException(409, "Another account already uses this email")
        data["email"] = email
    user.apply(data)
    db.commit()
    return user


@router.patch("/profile")
def patch_profile(body: dict = Body(...), user: User = Depends(current_user), db: Session = Depends(get_db)):
    return update_profile(db, user, body).to_dict()


@router.post("/change-password")
def change_password(body: dict = Body(...), user: User = Depends(current_user), db: Session = Depends(get_db)):
    if not verify_password(str(body.get("currentPassword", "")), user.password_hash):
        raise HTTPException(400, "Current password is incorrect")
    new = str(body.get("newPassword", ""))
    if problem := password_problem(new):
        raise HTTPException(400, problem)
    user.password_hash = hash_password(new)
    db.commit()
    return {"ok": True}
