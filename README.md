# AMIR Projects

A collection of practical software projects by Amir, a Computer Engineering student interested in Python, automation, AI, and computer networking.

## Featured project: AMIR Music Collection

A Telegram-based music submission and scheduled publishing system. The project separates incoming bot interactions from the scheduled publisher and uses Upstash Redis as a persistent queue.

### Architecture

- `bot/index.ts` — Telegram webhook service. Accepts audio submissions from the authorized administrator, queues message references in Redis, and reports queue status.
- `scheduler/index.ts` — scheduled publisher. Retrieves the next queued item and copies it to the configured Telegram channel.
- **Upstash Redis** — stores the publishing queue and basic publishing statistics.
- **Railway** — hosts the bot and the scheduled publisher as separate services.

### Configuration

Set the following variables in the hosting platform's environment/secret settings. Never commit real tokens or credentials.

| Variable | Used by | Purpose |
|---|---|---|
| `BOT_TOKEN` | Bot and scheduler | Telegram Bot API token |
| `ADMIN_ID` | Bot and scheduler | Authorized administrator's Telegram ID |
| `WEBHOOK_SECRET` | Bot | Validates Telegram webhook requests |
| `UPSTASH_REDIS_REST_URL` | Bot and scheduler | Redis REST endpoint |
| `UPSTASH_REDIS_REST_TOKEN` | Bot and scheduler | Redis authentication token |
| `CHANNEL_ID` | Scheduler | Destination Telegram channel |

### Operational notes

- The bot adds submitted audio to a queue; it does not publish submissions immediately.
- The scheduler's run frequency is configured separately in Railway.
- The bot exposes a `/health` endpoint for basic service health checks.
- The repository contains source code only; deployment secrets and service configuration remain in Railway.

## Skills and interests

- Programming: Python, TypeScript
- Automation and API integration
- Telegram bots and Redis-backed queues
- Computer networking

## Repository structure

```text
AMIR-Projects/
├── bot/
│   └── index.ts
├── scheduler/
│   └── index.ts
└── README.md
```

## Security

Do not add API tokens, passwords, private keys, personal identifiers, or production environment files to this repository. Store credentials as environment variables in the deployment platform.

---

Maintained by Amir.
