from concurrent.futures import ThreadPoolExecutor
from threading import Lock
import time

from fastapi import APIRouter, HTTPException, Query
import requests

from services.dashboard_service import (
    get_profile,
    get_contest,
    get_calendar,
    get_recent,
    get_contest_history,
    get_badges,
    get_topics,
    get_languages,
)

router = APIRouter()

CACHE_TTL_SECONDS = 300  # 5 minutes
_cache: dict[str, tuple[float, dict]] = {}
_cache_lock = Lock()
_executor = ThreadPoolExecutor(max_workers=8)


def _fetch_all(username: str) -> dict:
    tasks = {
        "profile": _executor.submit(get_profile, username),
        "contest": _executor.submit(get_contest, username),
        "calendar": _executor.submit(get_calendar, username),
        "recent": _executor.submit(get_recent, username),
        "history": _executor.submit(get_contest_history, username),
        "badges": _executor.submit(get_badges, username),
        "topics": _executor.submit(get_topics, username),
        "languages": _executor.submit(get_languages, username),
    }

    profile = tasks["profile"].result()
    if not profile or not profile.get("matchedUser"):
        # Cancel any still-queued tasks cleanly
        for key, future in tasks.items():
            if key != "profile":
                future.cancel()
        raise HTTPException(
            status_code=404,
            detail=f"LeetCode user '{username}' not found",
        )

    return {key: future.result() if key != "profile" else profile for key, future in tasks.items()}


@router.get("/{username}")
def dashboard(
    username: str,
    refresh: bool = Query(False, description="Bypass cache and fetch fresh data"),
):
    key = username.strip().lower()
    now = time.monotonic()

    if not refresh:
        with _cache_lock:
            cached = _cache.get(key)
            if cached and (now - cached[0]) < CACHE_TTL_SECONDS:
                return cached[1]

    try:
        data = _fetch_all(username.strip())
        with _cache_lock:
            _cache[key] = (now, data)
        return data
    except HTTPException:
        raise
    except (requests.RequestException, ValueError) as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Failed to fetch data from LeetCode: {exc}",
        )
