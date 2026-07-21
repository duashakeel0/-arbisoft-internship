"""Week 5 Day 2: tracing layer for the multi-agent system.

Week 4's agent_audit.log is a flat list of tool calls - fine for one
agent. Once a supervisor is calling workers, and each worker is calling
its own tools, a flat list stops answering the question that actually
matters when something breaks: *which agent* made *which* call, in
what order, and how long did each step take. This trace log adds the
one thing a flat audit log doesn't have - the agent name - plus
latency, so a failure three hops deep is traceable to the exact step
that caused it instead of a guessing game across the whole run.
"""

import logging
from pathlib import Path

TRACE_LOG_FILE = Path(__file__).resolve().parent.parent / "multiagent_trace.log"

# Plain text, not JSON - same principle as Week 4's audit log: this is
# meant to be opened and read by a person debugging a run, not parsed
# by another program.
_logger = logging.getLogger("agents.multiagent.trace")
if not _logger.handlers:
    _handler = logging.FileHandler(TRACE_LOG_FILE, encoding="utf-8")
    _handler.setFormatter(
        logging.Formatter("%(asctime)s | %(message)s", datefmt="%Y-%m-%d %H:%M:%S")
    )
    _logger.addHandler(_handler)
    _logger.setLevel(logging.INFO)
    _logger.propagate = False


def trace_call(
    agent_name: str,
    tool_name: str,
    inputs: dict,
    output: object,
    latency_ms: float,
    outcome: str = "OK",
) -> None:
    """Records one tool call inside the agent graph: which agent made
    it, what tool, what inputs, what came back, how long it took, and
    whether it succeeded - the exact five things you need to find a
    problem across a multi-agent run without re-running it."""
    _logger.info(
        "%-7s | %-20s | %-24s | %-50s | %6.0fms | -> %s",
        outcome,
        agent_name,
        tool_name,
        _format_inputs(inputs),
        latency_ms,
        _truncate(str(output)),
    )


def _format_inputs(inputs: dict) -> str:
    return ", ".join(f"{key}={value}" for key, value in inputs.items())


def _truncate(text: str, limit: int = 200) -> str:
    return text if len(text) <= limit else text[:limit] + "..."
