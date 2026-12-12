# Skill 工坊 (Skill Workshop) bot

An interactive helper for composing TapeAI Skill prompts, built with the [tapetape-bot SDK](https://github.com/spongemochi/tapetape-bot-sdk).

`/new` walks you through 5 questions (goal, input, output, rules, example) and returns a ready-to-paste Skill prompt.
Also: `/template` (meeting notes / data cleanup / code review / copywriting), `/tips`, `/checklist`, `/links`, `/about`.

Bilingual Chinese/English. No wallet access, no external APIs, never holds funds, never asks for secrets.

## Run

```bash
npm install tapetape-bot
node bot.mjs   # prints the invite link
```

Keep it online (pm2 or systemd). The `.data/` folder holds the bot identity key - never commit or share it.
