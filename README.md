# AMIR Projects

Personal projects and source code by Amir.

## AMIR Music Collection — Telegram bot

Source code for the Telegram bot and its scheduled publisher.

### Structure
- `bot/index.ts`: Telegram webhook handler, admin controls, audio intake and Redis queue integration.
- `scheduler/index.ts`: scheduled queue publisher that forwards queued Telegram messages to the channel.

### Required environment variables
Configure these in the hosting platform's secret/environment-variable settings. Do not commit real values:
- `BOT_TOKEN`
- `ADMIN_ID`
- `CHANNEL_ID` (publisher)
- `WEBHOOK_SECRET` (webhook service)
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

The bot and publisher are deployed separately on Railway. The source in this repository is a reference copy; Railway deployment configuration remains managed in the Railway project.
