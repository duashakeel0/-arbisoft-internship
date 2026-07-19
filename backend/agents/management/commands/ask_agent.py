"""Week 4 Day 2 + 3: ask the agent a question; it answers using real
backend tools (skills), and now has two kinds of memory.

Usage:
    python manage.py ask_agent "How many times was S101 present?"
    python manage.py ask_agent                     # interactive session

In-context memory: running with no question starts a REPL. Every turn's
question and answer stay in the `messages` list and get sent again on the
next request, so "tell me more about her" can resolve "her" from a
student named two turns ago. This memory is gone the moment the process
exits - it never touches disk.

Persistent memory: agent_memory.json (via agents/memory.py) survives
across separate runs. It's loaded once at startup and folded into the
system prompt, so a fact from last week's session is already "known"
before the first message of a brand new session is even sent - the
agent doesn't need to be told again, and it doesn't need to call a tool
to look it up either.
"""

import json

import anthropic
import httpx
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from agents.memory import format_memory_for_prompt, load_memory
from agents.skills import SKILL_FUNCTIONS, TOOL_SCHEMAS, SkillError

MODEL = "claude-sonnet-5"
MAX_TOOL_ROUNDS = 5

# In-context memory isn't free: every message in this list is re-sent (and
# re-billed, and re-read by the model) on every single turn. A long-running
# session has to cap this instead of letting it grow forever - here that
# just means dropping the oldest turns, not summarizing them, which is the
# simplest thing that keeps a session usable.
MAX_HISTORY_MESSAGES = 20


class Command(BaseCommand):
    help = "Ask the agent a question, or start an interactive session."

    def add_arguments(self, parser):
        parser.add_argument("question", type=str, nargs="?", default=None)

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

        memory = load_memory()
        system_prompt = format_memory_for_prompt(memory) or None
        if memory:
            self.stdout.write(
                self.style.WARNING(f"(loaded {len(memory)} remembered fact(s))")
            )

        if options["question"]:
            messages = [{"role": "user", "content": options["question"]}]
            reply = self._converse(client, messages, access_token, system_prompt)
            self.stdout.write(self.style.SUCCESS("Agent:"))
            self.stdout.write(reply)
            return

        self._run_repl(client, access_token, system_prompt)

    def _run_repl(self, client, access_token: str, system_prompt: str | None):
        self.stdout.write(
            "Interactive session - type 'exit' or leave blank to quit.\n"
        )
        messages: list = []
        while True:
            try:
                question = input("You: ").strip()
            except EOFError:
                break
            if not question or question.lower() in ("exit", "quit"):
                break

            messages.append({"role": "user", "content": question})
            reply = self._converse(client, messages, access_token, system_prompt)
            self.stdout.write(self.style.SUCCESS("Agent: ") + reply)
            messages.append({"role": "assistant", "content": reply})

            if len(messages) > MAX_HISTORY_MESSAGES:
                messages = messages[-MAX_HISTORY_MESSAGES:]

    def _converse(
        self, client, messages: list, access_token: str, system_prompt: str | None
    ) -> str:
        """Runs the tool-use loop for the current `messages` list (which
        already includes every earlier turn this session) and returns
        Claude's final text answer for this turn."""
        for _ in range(MAX_TOOL_ROUNDS):
            create_kwargs = {
                "model": MODEL,
                "max_tokens": 1024,
                "tools": TOOL_SCHEMAS,
                "messages": messages,
            }
            if system_prompt:
                create_kwargs["system"] = system_prompt

            response = client.messages.create(**create_kwargs)

            if response.stop_reason != "tool_use":
                return "".join(
                    block.text
                    for block in response.content
                    if block.type == "text"
                )

            messages.append({"role": "assistant", "content": response.content})

            tool_results = []
            for block in response.content:
                if block.type != "tool_use":
                    continue
                tool_results.append(self._run_tool(block, access_token))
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
