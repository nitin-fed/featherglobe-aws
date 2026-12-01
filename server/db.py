"""SQLite connection handling and password hashing helpers."""

import hashlib
import os
import secrets
import sqlite3
from collections.abc import Iterator
from pathlib import Path

# Default: <project>/db/profile-db.db (server/ and db/ are siblings).
# Override with the PROFILE_DB_PATH environment variable if needed.
DEFAULT_DB_PATH = Path(__file__).resolve().parent.parent / "db" / "profile-db.db"
DB_PATH = Path(os.getenv("PROFILE_DB_PATH", DEFAULT_DB_PATH))

PBKDF2_ITERATIONS = 600_000


def get_connection() -> Iterator[sqlite3.Connection]:
    """FastAPI dependency: one connection per request, committed on success."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def hash_password(password: str) -> str:
    """Hash a password with PBKDF2-SHA256 and a random salt (stdlib only)."""
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt.encode("utf-8"), PBKDF2_ITERATIONS
    )
    return f"pbkdf2_sha256${salt}${digest.hex()}"
