# Remii

Emergency agent and safety assistant from resqme. One React Native (Expo) app
for iOS and Android, plus a native Apple Watch app.

## Run it

You need Node 22.13 or newer (the LTS version from nodejs.org).

```bash
npm install
npx expo start
```

Sign in to the same Expo account in the terminal (`npx expo login`) and in the
Expo Go app, put the phone on the same Wi-Fi as the computer, then scan the QR
code with the phone's camera.

The app talks to the Remii server on Supabase (`supabase/`). The OpenAI key is
a secret on that server, named `OPENAI_API_KEY`, and is never in the app. After
editing a guide in `content/guides/`, run `node scripts/build-guides.mjs`.

An AI model that runs on the phone needs an installed build, not Expo Go. Until
then, offline answers are matching text from guides, files and past chats.

## Build it with Claude Code

```bash
claude
```

Say: `Do the next unchecked item in TODO.md.`

Claude Code reads `CLAUDE.md` on its own. That file holds the project rules.

## What is where

- `docs/build-plan.md`: the plan
- `docs/sitemap.md`: every screen
- `docs/screens/`: the design for each mocked screen
- `docs/demo-prompts.md`: the prompts that build the scripted demo
- `landing/`: the remii.ai website and waitlist (hosting steps in `landing/README.md`)
- `TODO.md`: the task list
- `CLAUDE.md`: instructions for Claude Code
