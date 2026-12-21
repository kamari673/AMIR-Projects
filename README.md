# AMIR Projects

A public portfolio of practical software projects by **Amir Hossein Kamari**, a Computer Engineering student focused on software development, automation, and backend systems.

## Featured Projects

### Volleyball Champions — Browser Game

A Persian-language 2D volleyball game built with HTML, CSS, and JavaScript. It features five stages, four selectable characters, an AI opponent, keyboard and touch controls, webcam-based motion tracking, audio effects, scoring, and special attacks.

- **Play online:** https://kamari673.github.io/AMIR-Projects/volleyball-champions/
- **Source code:** [volleyball-champions](./volleyball-champions)
- **Documentation:** [Volleyball Champions README](./volleyball-champions/README.md)

### AMIR Music Collection

A Telegram-based music submission and scheduled publishing system. It separates incoming bot interactions from scheduled publishing and uses Upstash Redis as a persistent queue.

### How It Works

1. An authorized administrator submits audio through the Telegram bot.
2. The bot stores the queued message reference in Redis.
3. A separate scheduler retrieves the next queued item.
4. The scheduler publishes it to the configured Telegram channel.

### Architecture

| Component | Responsibility |
|---|---|
| `bot/index.ts` | Telegram webhook, submission handling, queue management, and health endpoint |
| `scheduler/index.ts` | Retrieves and publishes queued items |
| **Upstash Redis** | Persistent queue and basic publishing statistics |
| **Railway** | Hosts the bot and scheduled publisher as separate services |

### Technology Stack

- TypeScript
- Telegram Bot API
- Upstash Redis
- Railway

### Configuration

Configure these variables in the hosting platform's environment/secret settings. **Never commit real credentials or production environment files.**

| Variable | Used by | Purpose |
|---|---|---|
| `BOT_TOKEN` | Bot and scheduler | Telegram Bot API token |
| `ADMIN_ID` | Bot and scheduler | Authorized administrator's Telegram ID |
| `WEBHOOK_SECRET` | Bot | Validates Telegram webhook requests |
| `UPSTASH_REDIS_REST_URL` | Bot and scheduler | Redis REST endpoint |
| `UPSTASH_REDIS_REST_TOKEN` | Bot and scheduler | Redis authentication token |
| `CHANNEL_ID` | Scheduler | Destination Telegram channel |

### Operational Notes

- Submissions are added to a queue; they are not published immediately.
- The scheduler's execution frequency is configured separately in Railway.
- The bot exposes a `/health` endpoint for basic health checks.
- Source code is stored here; deployment secrets and service configuration remain in Railway.

## Repository Structure

```text
AMIR-Projects/
├── bot/
│   └── index.ts
├── scheduler/
│   └── index.ts
├── volleyball-champions/\n│   ├── index.html\n│   └── README.md\n└── README.md
```

## Security

- Keep API tokens, passwords, private keys, and personal identifiers out of source control.
- Store secrets in the hosting platform's environment variables.
- Rotate any credential that is accidentally exposed.

---

Maintained by [Amir Hossein Kamari](https://github.com/kamari673).
