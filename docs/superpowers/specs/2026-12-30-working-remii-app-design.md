# Working Remii app: design

Approved by the owner on 30 December 2026 ("Build it in two steps").

## Intent

An app the owner can sign up to, use and trust on their own phone tonight.
Nothing on screen may pretend to work. If a feature is not real, it is not shown.

## Approaches considered

| Approach | Trade-off |
| --- | --- |
| **A. Expo Go first, installed app second (chosen)** | Something real to try at once. Expo Go cannot run an on-device model, so offline answers are search results until step 2 |
| B. Installed app only | Everything arrives together, but nothing to try until Apple signing is sorted |

## Step 1, in Expo Go

- **Accounts.** Email and password through Supabase. Optional: SOS, guides, plans, check-ins and offline search work signed out. Online answers need an account, so strangers cannot spend the owner's OpenAI credit.
- **Server.** One Supabase Edge Function, `remii`, holds the OpenAI key. Daily limits per account and across all accounts.
- **Chat.** Order for every question: danger check on the phone; life-safety guide shown word for word; online answer if signed in and connected; otherwise passages found on the phone.
- **Offline search.** Guides, imported files and past chats are searched on the phone and quoted with their source.
- **Files.** Notes are read on the phone. PDFs go to the server once to extract text and are not kept there. Photos stay on the phone unless sent in a chat.
- **Plans, check-ins, memory, contacts, activity.** SQLite on the phone. Check-ins are local notifications.
- **Briefing.** National Weather Service alerts and forecast for the phone's rounded location, plus items from the person's own plans. Earthquakes (USGS), wildfires (NIFC) and major world disasters (GDACS) are downloaded whole and matched to the location on the phone, so the location is not sent. Last copy kept, with its age. Local events (community events, concerts, sports) are off until the person types a town. Then the server asks OpenAI to search the web for that town, at most once a day on opening, and keeps only events that have a date in the next 14 days and a page the search really visited. Ticketmaster's free API is the recommended addition for concerts and sports once an account exists; its terms do not allow making money from the API, so that needs checking before launch.
- **Products.** Read live from resqme.com's public catalogue, labelled as resqme's.
- **SOS.** `tel:911`; a text to contacts, with location, that the person sends themselves.
- **Voice.** Record, transcribe on the server, answer, read aloud. Needs a connection in step 1 and says so.

## Step 2, the installed app

- Apple Foundation Models when the phone reports them available; otherwise Gemma, downloaded once. Both will sit behind one interface, `OnDeviceModel`, added in step 2. On-phone speech recognition.

## What leaves the phone

Only for an online answer: the question, recent messages in that chat, matching passages and matching memories. Household details are sent only if the person turns that on; medical notes are never sent. OpenAI requests use `store: false`.

## Not shown

Silent 911 alert (needs RapidSOS), Remii's email, browser view, approvals, connected apps, night-out check-in, shared trip, Apple Watch. The route files stay as placeholders and nothing links to them.

## Constraints

`CLAUDE.md` rules 1 to 7. The model never writes life-safety steps. Drafts are labelled "Draft, not reviewed" and excluded from release builds.

## Builder's calls

- Search is written in TypeScript (BM25) rather than SQLite FTS, so it is testable and runs the same everywhere.
- The two model layers each check for life-safety topics: rules on the phone, and a flag in the server's structured reply that blocks generated steps.
