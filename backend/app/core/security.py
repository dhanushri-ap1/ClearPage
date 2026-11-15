from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any
from uuid import UUID

import jwt

from app.core.config import Settings
from app.core.exceptions import UnauthenticatedError


@dataclass(frozen=True)
class AuthIdentity:
    user_id: UUID
    email: str
    claims: dict[str, Any]


def decode_supabase_token(token: str, settings: Settings) -> AuthIdentity:
    if not token:
        raise UnauthenticatedError("Missing access token.")

    if settings.dev_bypass_enabled and token.startswith("dev:"):
        return _decode_dev_token(token)

    secret = settings.SUPABASE_JWT_SECRET
    if not secret or secret == "change-me-in-development-only" and settings.is_production:
        raise UnauthenticatedError("Authentication is not configured.")

    try:
        payload = jwt.decode(
            token,
            secret,
            algorithms=["HS256"],
            audience=settings.SUPABASE_JWT_AUDIENCE,
            options={"require": ["exp", "sub"]},
        )
    except jwt.ExpiredSignatureError as exc:
        raise UnauthenticatedError("Access token has expired.") from exc
    except jwt.InvalidTokenError as exc:
        raise UnauthenticatedError("Invalid access token.") from exc

    sub = payload.get("sub")
    email = (payload.get("email") or "").strip().lower()
    if not sub or not email:
        raise UnauthenticatedError("Token is missing identity claims.")
    try:
        user_id = UUID(str(sub))
    except ValueError as exc:
        raise UnauthenticatedError("Token subject is not a valid user id.") from exc
    return AuthIdentity(user_id=user_id, email=email, claims=payload)


def _decode_dev_token(token: str) -> AuthIdentity:
    # Format: dev:<uuid>:<email>
    parts = token.split(":", 2)
    if len(parts) != 3:
        raise UnauthenticatedError("Invalid development token.")
    try:
        user_id = UUID(parts[1])
    except ValueError as exc:
        raise UnauthenticatedError("Invalid development token.") from exc
    email = parts[2].strip().lower()
    if "@" not in email:
        raise UnauthenticatedError("Invalid development token.")
    return AuthIdentity(
        user_id=user_id,
        email=email,
        claims={"sub": str(user_id), "email": email, "dev": True, "exp": datetime.now(timezone.utc).timestamp() + 3600},
    )


def create_dev_token(user_id: UUID, email: str) -> str:
    return f"dev:{user_id}:{email.lower()}"
