"""Week 4 Day 5: plugins - file-read and web-search.

A plugin is architecturally the same thing as a skill in skills.py -
same name/description/input_schema shape, same "function the agent can
call" contract - the only real difference is that these two reach
outside CampusHub's own API entirely: one touches the local filesystem,
the other calls a third-party web service. Same surface, wider reach.
"""

from pathlib import Path

import httpx
from pypdf import PdfReader

SAMPLE_FILES_DIR = Path(__file__).resolve().parent / "sample_files"


class PluginError(Exception):
    """Raised when a plugin can't complete - handled the same way
    SkillError is, just named separately since these aren't backend-API
    errors."""


def read_file(access_token: str, file_path: str) -> dict:
    """Reads a .txt or .pdf file and returns its text content.

    Deliberately restricted to SAMPLE_FILES_DIR: a file-read tool that
    accepted any path could be pointed at backend/.env or db.sqlite3 by
    a bad prompt, so the resolved path has to land inside the allowed
    folder before anything gets opened - the same "don't trust it by
    default" principle as the pre-hook in hooks.py, just applied to
    paths instead of a specific dangerous action.

    access_token is unused (this never touches the backend API) but is
    kept so every skill/plugin can be dispatched with the same call
    signature."""
    allowed_root = SAMPLE_FILES_DIR.resolve()
    requested = (SAMPLE_FILES_DIR / file_path).resolve()
    if allowed_root != requested and allowed_root not in requested.parents:
        raise PluginError(
            f"Refusing to read '{file_path}': only files inside "
            f"agents/sample_files/ can be read."
        )
    if not requested.exists():
        raise PluginError(f"File not found: {file_path}")

    if requested.suffix.lower() == ".pdf":
        reader = PdfReader(str(requested))
        text = "\n".join(page.extract_text() or "" for page in reader.pages)
    else:
        text = requested.read_text(encoding="utf-8")

    return {"file": file_path, "content": text.strip()}


def web_search(access_token: str, query: str) -> dict:
    """Looks up a query with DuckDuckGo's free Instant Answer API - no
    key, no signup, a real live HTTP call. Returns whatever short
    abstract/definition DuckDuckGo has for the query; this is an
    instant-answer lookup, not a full search-engine result page.

    access_token is unused - a public search API needs no CampusHub
    auth - but kept for the same uniform dispatch signature."""
    response = httpx.get(
        "https://api.duckduckgo.com/",
        params={"q": query, "format": "json", "no_html": 1, "skip_disambig": 1},
        # DuckDuckGo's instant-answer endpoint returns an empty result
        # for the default httpx User-Agent - a real browser-like one is
        # required to get an actual AbstractText back.
        headers={"User-Agent": "Mozilla/5.0 CampusHubAgent/1.0"},
    )
    response.raise_for_status()
    data = response.json()

    summary = data.get("AbstractText") or data.get("Answer")
    if not summary:
        related = data.get("RelatedTopics") or []
        if related and isinstance(related[0], dict):
            summary = related[0].get("Text")
    if not summary:
        raise PluginError(f"No instant answer found for '{query}'.")

    return {
        "query": query,
        "summary": summary,
        "source": data.get("AbstractURL") or "https://duckduckgo.com/",
    }


PLUGIN_TOOL_SCHEMAS = [
    {
        "name": "read_file",
        "description": (
            "Read the contents of a .txt or .pdf file from the agent's "
            "sample_files folder (e.g. a new student roster) and return "
            "its text. Use this before acting on data described in a "
            "file - read it first, then decide what to do with it."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "file_path": {
                    "type": "string",
                    "description": (
                        "Filename inside agents/sample_files/, e.g. "
                        "'roster.pdf'."
                    ),
                },
            },
            "required": ["file_path"],
        },
    },
    {
        "name": "web_search",
        "description": (
            "Look something up on the web and get a short factual "
            "summary back. Use this for general knowledge questions "
            "that have nothing to do with CampusHub's own student or "
            "attendance data."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "query": {
                    "type": "string",
                    "description": "What to search for.",
                },
            },
            "required": ["query"],
        },
    },
]

PLUGIN_FUNCTIONS = {
    "read_file": read_file,
    "web_search": web_search,
}
