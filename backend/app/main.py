"""
Vodafone SME Sales Assistant — backend (FastAPI + SQLAlchemy).

Run:  python -m uvicorn app.main:app --reload --port 5000
"""
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from .routers import api, auth
from .seed import init_db


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()  # create tables + first-run sample data
    yield


app = FastAPI(title="Sales Assistant API", version="2.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,  # the login cookie
    allow_methods=["*"],
    allow_headers=["*"],
)


# The frontend reads `message` from error responses.
@app.exception_handler(HTTPException)
async def http_error(_: Request, exc: HTTPException):
    return JSONResponse(status_code=exc.status_code, content={"message": exc.detail})


@app.exception_handler(RequestValidationError)
async def validation_error(_: Request, exc: RequestValidationError):
    return JSONResponse(status_code=422, content={"message": "Invalid request", "errors": exc.errors()})


app.include_router(auth.router)
app.include_router(api.router)

# Serve the built frontend (frontend/dist) when it exists — single-server mode.
DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if (DIST / "index.html").exists():
    app.mount("/assets", StaticFiles(directory=DIST / "assets"), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def spa(full_path: str):
        if full_path.startswith("api/"):
            return JSONResponse(status_code=404, content={"message": "Not found"})
        file = (DIST / full_path).resolve()
        if full_path and file.is_file() and DIST.resolve() in file.parents:
            return FileResponse(file)
        return FileResponse(DIST / "index.html")
