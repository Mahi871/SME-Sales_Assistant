"""
Application configuration, read from environment variables (or backend/.env).

  DATABASE_URL     default: sqlite:///<backend>/sales_assistant.db
                   PostgreSQL: postgresql://user:password@host:5432/sales_assistant
                   (postgres:// and postgresql:// are accepted and converted for SQLAlchemy)
  SECRET_KEY       signs login tokens. Locally it is generated once and saved to
                   backend/.secret_key if not set. On Vercel it MUST be set.
  TOKEN_HOURS      how long a login lasts (default 8)
  COOKIE_SECURE    "true" when the site is served over HTTPS (default: true on Vercel)
  SEED_DEMO_USER   "false" to skip creating the demo account
"""
import os
import secrets
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent

# Vercel sets VERCEL=1 in every build and function. There the file system is
# read-only and temporary, so nothing may be written to disk.
ON_VERCEL = bool(os.getenv("VERCEL"))


class ConfigError(RuntimeError):
    """A required setting is missing. The message says how to fix it."""


def _load_env_file() -> None:
    env = BACKEND_DIR / ".env"
    if env.exists():
        for line in env.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, value = line.split("=", 1)
                os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def _database_url() -> str:
    url = os.getenv("DATABASE_URL") or os.getenv("POSTGRES_URL")
    if not url:
        if ON_VERCEL:
            raise ConfigError(
                "DATABASE_URL is not set. Add a Postgres database to the Vercel project "
                "(Storage → Neon) or set DATABASE_URL in Settings → Environment Variables, then redeploy."
            )
        return f"sqlite:///{(BACKEND_DIR / 'sales_assistant.db').as_posix()}"
    # Hosted Postgres providers (Neon, Supabase, …) hand out postgres:// or postgresql://
    # URLs; SQLAlchemy needs the driver named explicitly.
    for prefix in ("postgres://", "postgresql://"):
        if url.startswith(prefix):
            return "postgresql+psycopg://" + url[len(prefix):]
    return url


def _secret_key() -> str:
    if os.getenv("SECRET_KEY"):
        return os.environ["SECRET_KEY"]
    if ON_VERCEL:
        raise ConfigError(
            "SECRET_KEY is not set. Add a long random value in Vercel → Settings → Environment Variables, then redeploy."
        )
    path = BACKEND_DIR / ".secret_key"
    if not path.exists():
        path.write_text(secrets.token_urlsafe(48), encoding="utf-8")
    return path.read_text(encoding="utf-8").strip()


def _flag(name: str, default: bool) -> bool:
    return os.getenv(name, "true" if default else "false").strip().lower() == "true"


_load_env_file()

DATABASE_URL = _database_url()
SECRET_KEY = _secret_key()
TOKEN_HOURS = int(os.getenv("TOKEN_HOURS", "8"))
COOKIE_NAME = "sa_session"
COOKIE_SECURE = _flag("COOKIE_SECURE", default=ON_VERCEL)
SEED_DEMO_USER = _flag("SEED_DEMO_USER", default=True)
MAX_FAILED_LOGINS = 5
LOCKOUT_MINUTES = 15
