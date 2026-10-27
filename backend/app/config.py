"""
Application configuration, read from environment variables (or backend/.env).

  DATABASE_URL     default: sqlite:///<backend>/sales_assistant.db
                   PostgreSQL: postgresql+psycopg://user:password@localhost:5432/sales_assistant
  SECRET_KEY       signs login tokens. Generated once and saved to backend/.secret_key if not set.
  TOKEN_HOURS      how long a login lasts (default 8)
  COOKIE_SECURE    "true" when the site is served over HTTPS
  SEED_DEMO_USER   "false" to skip creating the demo account
"""
import os
import secrets
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent


def _load_env_file() -> None:
    env = BACKEND_DIR / ".env"
    if env.exists():
        for line in env.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, value = line.split("=", 1)
                os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def _secret_key() -> str:
    if os.getenv("SECRET_KEY"):
        return os.environ["SECRET_KEY"]
    path = BACKEND_DIR / ".secret_key"
    if not path.exists():
        path.write_text(secrets.token_urlsafe(48), encoding="utf-8")
    return path.read_text(encoding="utf-8").strip()


_load_env_file()

DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{(BACKEND_DIR / 'sales_assistant.db').as_posix()}")
SECRET_KEY = _secret_key()
TOKEN_HOURS = int(os.getenv("TOKEN_HOURS", "8"))
COOKIE_NAME = "sa_session"
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "false").lower() == "true"
SEED_DEMO_USER = os.getenv("SEED_DEMO_USER", "true").lower() == "true"
MAX_FAILED_LOGINS = 5
LOCKOUT_MINUTES = 15
