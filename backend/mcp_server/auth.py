"""Logs the MCP server in as the CampusHub agent account.

Same account, same /api/auth/login/ flow, same real RBAC that
agents/skills.py already uses for the Week 4 agent - MCP is just a
different door into the same house, not a special bypass. Requires
django.setup() to have already run (done in campushub_server.py before
this module is imported) so settings.AGENT_USERNAME etc. are available.
"""

import httpx
from django.conf import settings

_cached_token: str | None = None


def get_access_token() -> str:
    """Returns a cached bearer token, logging in the first time. Access
    tokens are short-lived (30 min per SIMPLE_JWT settings), so a
    long-running MCP server process calls invalidate_token() after a
    401 to force a fresh login on the next call, rather than logging in
    exactly once and eventually failing silently."""
    global _cached_token
    if _cached_token is None:
        _cached_token = _login()
    return _cached_token


def invalidate_token() -> None:
    global _cached_token
    _cached_token = None


def _login() -> str:
    if not settings.AGENT_USERNAME or not settings.AGENT_PASSWORD:
        raise RuntimeError(
            "AGENT_USERNAME / AGENT_PASSWORD are not set in backend/.env."
        )
    # Explicit generous timeout: password hashing (PBKDF2) makes login
    # the slowest endpoint in the API by design, and on a loaded dev
    # machine it can take several seconds - past httpx's ~5s default,
    # which turns a merely slow login into a hard, misleading failure.
    response = httpx.post(
        f"{settings.AGENT_API_BASE_URL}/auth/login/",
        json={
            "username": settings.AGENT_USERNAME,
            "password": settings.AGENT_PASSWORD,
        },
        timeout=20.0,
    )
    response.raise_for_status()
    return response.json()["access"]
