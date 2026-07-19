import anthropic
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    """Week 4 Day 1: nothing agentic yet - just proves the Anthropic
    SDK is wired up correctly before any planner/executor/tool-use
    loop gets built on top of it. Run with: manage.py hello_agent
    """

    help = "Sends one message to Claude and prints the response."

    def handle(self, *args, **options):
        if not settings.ANTHROPIC_API_KEY:
            raise CommandError(
                "ANTHROPIC_API_KEY is not set. Add it to backend/.env "
                "(see backend/.env.example) - get a key from "
                "https://console.anthropic.com/"
            )

        client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)

        response = client.messages.create(
            model="claude-sonnet-5",
            max_tokens=200,
            messages=[
                {
                    "role": "user",
                    "content": (
                        "Say hello, and in one sentence, confirm this "
                        "connection to the Claude API is working."
                    ),
                }
            ],
        )

        self.stdout.write(self.style.SUCCESS("Claude responded:"))
        self.stdout.write(response.content[0].text)
