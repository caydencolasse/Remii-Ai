# Working Remii app, step 1: implementation plan

**Goal:** every screen reachable in the app runs on real data in Expo Go.

**Architecture:** thin screens over `src/lib`. SQLite is the only store on the phone; a small change bus refreshes screens. One Edge Function talks to OpenAI, PDFs and resqme.com.

**Tech stack:** Expo SDK 58, Expo Router, expo-sqlite, supabase-js, OpenAI Responses API.

**Spec:** `docs/superpowers/specs/2026-12-30-working-remii-app-design.md`

**Execution:** native, in one session.

## Global constraints

- No secrets in the app. `CLAUDE.md` rules 1 to 7 apply to every task.
- Colours, spacing and type only from `src/constants/theme.ts`. Touch targets at least 44 points.
- Typecheck, lint and tests pass before a task is ticked.

## Review focus

1. "What goes in a first aid kit?" must not open the emergency path; "my dad is choking" must.
2. Signal drops mid-question: the question is kept and answered from the phone.
3. Server key missing or limit reached: say so plainly and fall back to the phone.
4. The model returns life-safety steps or an unknown product: the app shows neither.
5. Location refused: SOS text still opens, without a location.

## Tasks

- [x] **1. Server.** `supabase/migrations/*`, `supabase/functions/remii/{index,logic}.ts`. Actions `chat`, `transcribe`, `extract`, `status`, `delete_account`. Tables `usage_daily`, `issue_reports` with row-level security. Tests: `parseReply` drops unknown products and strips steps when `life_safety` is true.
- [x] **2. On-phone data.** `src/lib/db.ts` (schema, `useLive`), `src/lib/store/*`. Guides compiled by `scripts/build-guides.mjs` into `src/content/guides.generated.ts`; a test fails if they drift.
- [x] **3. Search and safety.** `src/lib/search.ts` `searchPassages(query, passages, limit)`, `src/lib/danger.ts` `checkDanger(text): 'medical' | 'vehicle' | 'fire' | 'self-harm' | null`.
- [x] **4. Answer route.** `src/lib/answer.ts` `answer(input, deps): Promise<Reply>`; deps injected so each branch is tested.
- [x] **5. Shared components**, tab bar, header.
- [x] **6. Chat, history, voice, SOS.**
- [x] **7. Plans, Briefing, Ideas, Library.**
- [x] **8. Welcome, account, profile, settings, menu.**
- [ ] **9. End to end:** real sign-up against the server, screenshots of each screen, `expo export` for iOS.
