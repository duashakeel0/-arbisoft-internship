"""Week 4 Day 2: ask the agent a natural-language question and let it
call real backend tools (skills) to answer it.

Usage:
    python manage.py ask_agent "How many times was S101 present?"

Flow (the ReAct-style tool-use loop):
    1. Send the question + TOOL_SCHEMAS to Claude.
    2. If Claude's stop_reason is "tool_use", run the matching Python
       function from SKILL_FUNCTIONS against the real API, and send the
       result back as a tool_result message.
    3. Repeat until Claude stops asking for tools and returns final text.
"""

import json

import anthropic
import httpx
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from agents.skills import SKILL_FUNCTIONS, TOOL_SCHEMAS, SkillError

MODEL = "claude-sonnet-5"
MAX_TOOL_ROUNDS = 5


class Command(BaseCommand):
    help = "Ask the agent a question; it answers using real backend tools."

    def add_arguments(self, parser):
        parser.add_argument("question", type=str)

    def handle(self, *args, **options):
        if not settings.ANTHROPIC_API_KEY:
            raise CommandError(
                "ANTHROPIC_API_KEY is not set. Add it to backend/.env."
            )
        if not settings.AGENT_USERNAME or not settings.AGENT_PASSWORD:
            raise CommandError(
                "AGENT_USERNAME / AGENT_PASSWORD are not set. Add them "
                "to backend/.env."
            )

        access_token = self._login()
        client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)

        messages = [{"role": "user", "content": options["question"]}]

        for _ in range(MAX_TOOL_ROUNDS):
            response = client.messages.create(
                model=MODEL,
                max_tokens=1024,
                tools=TOOL_SCHEMAS,
                messages=messages,
            )

            if response.stop_reason != "tool_use":
                final_text = "".join(
                    block.text
                    for block in response.content
                    if block.type == "text"
                )
                self.stdout.write(self.style.SUCCESS("Agent:"))
                self.stdout.write(final_text)
                return

            messages.append({"role": "assistant", "content": response.content})

            tool_results = []
            for block in response.content:
                if block.type != "tool_use":
                    continue
                tool_results.append(
                    self._run_tool(block, access_token)
                )
            messages.append({"role": "user", "content": tool_results})

        raise CommandError(
            f"Agent didn't finish within {MAX_TOOL_ROUNDS} tool-use rounds."
        )

    def _login(self) -> str:
        """Authenticates as the agent's own account through the real
        login endpoint - the same JWT flow a human client uses."""
        response = httpx.post(
            f"{settings.AGENT_API_BASE_URL}/auth/login/",
            json={
                "username": settings.AGENT_USERNAME,
                "password": settings.AGENT_PASSWORD,
            },
        )
        if response.status_code != 200:
            raise CommandError(
                f"Agent login failed ({response.status_code}): "
                f"{response.text}. Is the backend running on "
                f"{settings.AGENT_API_BASE_URL}?"
            )
        return response.json()["access"]

    def _run_tool(self, block, access_token: str) -> dict:
        """Executes one tool_use block and formats the outcome as a
        tool_result content block, success or error either way."""
        tool_name = block.name
        tool_input = block.input
        self.stdout.write(f"  -> calling {tool_name}({tool_input})")

        skill_function = SKILL_FUNCTIONS.get(tool_name)
        if skill_function is None:
            return {
                "type": "tool_result",
                "tool_use_id": block.id,
                "content": f"Unknown tool: {tool_name}",
                "is_error": True,
            }

        try:
            result = skill_function(access_token, **tool_input)
            return {
                "type": "tool_result",
                "tool_use_id": block.id,
                "content": json.dumps(result),
            }
        except (SkillError, httpx.HTTPStatusError) as error:
            return {
                "type": "tool_result",
                "tool_use_id": block.id,
                "content": str(error),
                "is_error": True,
            }
