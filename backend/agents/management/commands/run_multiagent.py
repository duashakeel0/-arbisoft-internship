"""Week 5 Day 2: run the supervisor + worker multi-agent system.

Usage:
    python manage.py run_multiagent "Generate this week's attendance \
report and flag at-risk students"

Reuses the same agent login helper the MCP server uses (mcp_server/
auth.py) - one shared identity across the Week 4 CLI agent, the MCP
server, and this multi-agent system, all bound by the same real RBAC.
"""

import sys

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from agents.multiagent.supervisor import run_supervisor
from mcp_server.auth import get_access_token


class Command(BaseCommand):
    help = "Run the supervisor + worker multi-agent system on a goal."

    def add_arguments(self, parser):
        parser.add_argument("goal", type=str)

    def handle(self, *args, **options):
        if not settings.ANTHROPIC_API_KEY:
            raise CommandError("ANTHROPIC_API_KEY is not set. Add it to backend/.env.")
        if not settings.AGENT_USERNAME or not settings.AGENT_PASSWORD:
            raise CommandError(
                "AGENT_USERNAME / AGENT_PASSWORD are not set. Add them to backend/.env."
            )

        try:
            access_token = get_access_token()
        except Exception as error:
            raise CommandError(
                f"Agent login failed: {error}. Is the backend running on "
                f"{settings.AGENT_API_BASE_URL}?"
            ) from error

        answer = run_supervisor(options["goal"], access_token)
        self.stdout.write(self.style.SUCCESS("Supervisor:"))
        self.stdout.write(_console_safe(answer))


def _console_safe(text: str) -> str:
    """Claude sometimes answers with emoji; this console's encoding
    (cp1252 on this Windows setup) can't print several of them and
    raises UnicodeEncodeError instead of just skipping the character.
    Replacing unencodable characters keeps the command from crashing
    on a perfectly valid answer just because of a terminal limitation."""
    encoding = sys.stdout.encoding or "utf-8"
    return text.encode(encoding, errors="replace").decode(encoding)
