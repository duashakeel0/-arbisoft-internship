"""Week 4 Day 3: persistent key-value memory.

In-context memory (the growing `messages` list in ask_agent.py) only lives
as long as one process is running - it's gone the moment the command exits.
This module is the other kind: a handful of facts written to a small JSON
file on disk, so they're still there the next time the command runs,
in a completely new process with no conversation history at all.

Deliberately a plain JSON file, not a database table or Redis - the ticket
only needs a handful of small facts (a preference, a flag), and a file
you can open and read is the simplest thing that's actually correct here.
"""

import json
from pathlib import Path

MEMORY_FILE = Path(__file__).resolve().parent / "agent_memory.json"


def load_memory() -> dict:
    if not MEMORY_FILE.exists():
        return {}
    with open(MEMORY_FILE, encoding="utf-8") as f:
        return json.load(f)


def save_memory(memory: dict) -> None:
    with open(MEMORY_FILE, "w", encoding="utf-8") as f:
        json.dump(memory, f, indent=2)


def remember(key: str, value: str) -> None:
    memory = load_memory()
    memory[key] = value
    save_memory(memory)


def recall(key: str) -> str | None:
    return load_memory().get(key)


def format_memory_for_prompt(memory: dict) -> str:
    """Turns stored facts into a short block for the system prompt - this
    is how a brand new session "remembers" something without the user
    repeating it: the fact is already sitting in context before the
    first message is even sent."""
    if not memory:
        return ""
    lines = "\n".join(f"- {key}: {value}" for key, value in memory.items())
    return (
        "Facts remembered from previous sessions (use these without "
        "asking the user to repeat them):\n" + lines
    )
