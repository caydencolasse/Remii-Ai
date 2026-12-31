# Remii app sitemap

Version 0.3, 22 December 2026. Covers the React Native phone app (iOS and Android) and the native Apple Watch app.

**Built so far (30 December 2026):** every phone screen works except the ones listed here, which are placeholders and are not linked from the app: `/welcome/model`, `/welcome/night-out`, `/remii/approvals`, `/remii/browser`, `/remii/email`, `/sos/silent`, `/sos/silent/active`, `/settings/watch`, `/settings/connected-apps`, `/settings/night-out`, `/check-in/drive`, `/check-in/drive/ride`, `/trip`, `/trip/confirm`. The Status column below is about designs, not code.

Legend: **[M]** mocked up on the design canvas, **[ ]** not yet designed, *(offline)* works with no connection, *(online)* needs a connection.

Route names are the paths the app's router will use (Expo Router file names).

---

## 1. Phone app

### 1.1 First run (shown once)

| Route | Screen | Purpose | Status |
| --- | --- | --- | --- |
| `/welcome` | Welcome | Remii introduces itself; what it does and does not do | [ ] |
| `/welcome/account` | Your account | Create an account or sign in, for online answers; Not now skips it | [ ] |
| `/welcome/permissions` | Permissions | Notifications (for check-ins), microphone, location; each explained and skippable | [ ] |
| `/welcome/night-out` | Night-out check-in | Offers the check-in before driving home: what it uses, a friends switch, Turn on or Not now. Turn on leads to the phone's own location and motion prompts *(Phase 10)* | [M] First run — night-out check-in |
| `/welcome/model` | Offline setup | Checks the phone, downloads the on-device model over Wi-Fi, shows progress | [ ] |
| `/welcome/contacts` | Emergency contacts | Add one or more people Remii may text in an emergency | [ ] |
| `/welcome/household` | About you | Household, vehicle, region; all optional, stored on the phone | [ ] |

### 1.2 Main tabs (floating tab bar, always visible)

```
/                       Chat            (tab 1)
/briefing               Briefing        (tab 2)
/ideas                  Ideas           (tab 3)
/plans                  Plans           (tab 4)
/library                Library         (tab 5)
```

#### Tab 1 — Chat `/`

| Route / state | Screen | Notes | Status |
| --- | --- | --- | --- |
| `/` | Chat, on-device | Default. Grey Wi-Fi icon by Remii's name (green when online). Step lists, check-in cards *(offline)* | [M] Chat — power outage |
| `/` (online reply) | Chat, online | Product cards with photo, reason, price, link out *(online)* | [M] Chat — product recommendations |
| `/voice` | Voice | Full-screen Remii, waveform, live transcript, mic and SOS *(offline)* | [M] Voice |
| `/` + attach sheet | Add photo or file | Camera, photo library, file picker | [ ] |
| `/` + check-in sheet | Schedule a check-in | Pick a time; choose whether a missed check-in alerts a contact | [ ] |
| `/check-in/[id]` | Check-in | Answer or cancel a check-in; opened by its notification *(offline)* | [ ] |
| `/history` | Past conversations | Opened from Search in the side menu | [ ] |

#### Tab 2 — Briefing `/briefing`

| Route / state | Screen | Notes | Status |
| --- | --- | --- | --- |
| `/briefing` | Briefing feed | Local weather alerts, earthquakes and wildfires nearby, major disasters worldwide, local events near a town the user typed (off by default), items tied to the user's plans *(online, last copy kept offline)* | [M] Briefing |
| `/briefing/[id]` | Briefing item | Full item with sources; Discuss opens Chat with the item attached | [ ] |
| `/briefing/settings` | What Remii watches | Alert types, town for local events, quiet hours | [ ] |

#### Tab 3 — Ideas `/ideas`

| Route / state | Screen | Notes | Status |
| --- | --- | --- | --- |
| `/ideas` | Ideas list | Things Remii offers to do; tapping one starts it in Chat *(offline)* | [M] Ideas |

#### Tab 4 — Plans `/plans`

| Route / state | Screen | Notes | Status |
| --- | --- | --- | --- |
| `/plans` | Plans | Tracked plans, then Create a plan by area: Home, Vehicle, Family, Outdoors *(offline)* | [M] Plans |
| `/plans` + create sheet | Create a plan | Explains the chat interview; Let's do it opens Chat | [M] Plans — create sheet |
| `/plans/[id]` | Plan detail | Checklist items, what is missing, product links for gaps | [ ] |
| `/plans/[id]/share` | Share a plan | Export a one-page PDF or send to a family member | [ ] |

#### Tab 5 — Library `/library`

| Route / state | Screen | Notes | Status |
| --- | --- | --- | --- |
| `/library` | Guides | PDFs and .md files Remii can answer from; which are also on the watch *(offline)* | [M] Library — guides |
| `/library/media` | Media | Photos, maps and videos Remii saved | [M] Library — media, empty |
| `/library/[id]` | Guide reader | Read a guide; step-by-step mode for reviewed guides | [ ] |
| `/library` + add sheet | Add a guide | Import a PDF or note; shows indexing progress | [ ] |

### 1.3 Remii profile (opened by tapping Remii in any header)

```
/remii                  Activity        (sub-tab 1)
/remii/approvals        Approvals       (sub-tab 2)
/remii/browser          Browser         (sub-tab 3)
/remii/about-you        About you       (sub-tab 4)
/remii/email            Email           (sub-tab 5)
```

| Route / state | Screen | Notes | Status |
| --- | --- | --- | --- |
| `/remii` | Activity | What Remii did, grouped by day | [M] Remii profile — activity |
| `/remii/approvals` | Approvals | Anything Remii wants to buy, book or send waits here | [M] Remii profile — approvals |
| `/remii/browser` | Browser | Live view of pages Remii opens *(online)* | [M] Remii profile — browser |
| `/remii/about-you` | About you | Household and Memory cards; read, edit, erase | [M] Remii profile — about you |
| `/remii/about-you/household` | Household | People, vehicle, medical notes, emergency contacts | [ ] |
| `/remii/about-you/memory` | Memory | List of what Remii remembers and the files the user added, each item deletable; add a file from iCloud Drive, Google Drive or the phone | [ ] |
| `/remii/email` | Email | Give Remii its own address *(online)* | [M] Remii profile — email |
| `/remii` + edit menu | Edit Remii | Change expression, edit name, change voice | [M] Remii profile — edit menu |
| `/remii/share` | Share Remii | Invite card and share targets | [M] Share Remii |

### 1.4 Emergency (reachable from the red SOS button on Chat and Voice)

| Route / state | Screen | Notes | Status |
| --- | --- | --- | --- |
| `/sos` | Emergency SOS | Call 911, I can't talk, alert contacts, first aid, trapped in a vehicle *(offline)* | [M] Emergency SOS |
| `/sos/guide/[id]` | Emergency steps | One reviewed step per screen, large type, read aloud | [ ] |
| `/sos/alert-sent` | Contacts alerted | Confirms who was texted and with what location | [ ] |
| `/sos/silent` | Silent alert | "I can't talk". Shows what will be sent (location, name and phone, medical notes, contacts), optional reason chips, hold to send, Call 911 instead. Needs a data connection and says so *(Phase 9, needs RapidSOS)* | [M] Silent alert — confirm and send |
| `/sos/silent/active` | Silent alert: status and chat | Four status steps (alert sent, contacts texted, agent checking, passed to 911), text chat with the safety agent, quick replies, Call 911 always in the header. No sound or vibration | [M] Silent alert — status and chat |

### 1.5 Side menu and settings (opened from the menu button in any header)

| Route | Screen | Notes | Status |
| --- | --- | --- | --- |
| `/menu` | Side menu | Slides in from the left over the current screen. Tabs, Create a space, side chats, Settings, Search, New chat | [M] Side menu |
| `/menu` + create space | Create a space | Add a space for a trip, a vehicle or a person; hold a tab to reorder | [ ] |
| `/settings` | Settings | "Ready offline" card, then the rows below | [M] Settings |
| `/settings/offline` | Offline model | Model in use, storage used, re-download, on-device only switch | [ ] |
| `/settings/contacts` | Emergency contacts | Add, remove, test message | [ ] |
| `/settings/watch` | Apple Watch | Which guides sync to the watch | [ ] |
| `/settings/permissions` | Permissions | Notifications, microphone, location, contacts | [ ] |
| `/settings/connected-apps` | Connected apps | Apps Remii may act in *(online)* | [ ] |
| `/settings/notifications` | Check-ins and alerts | Quiet hours, missed check-in behaviour | [ ] |
| `/settings/night-out` | Night-out check-in | On or off, places that count, ask-after time, only when I drove there, places to skip, friends and how each is told, time to cancel, erase visits *(Phase 10)* | [M] Settings — night-out check-in |
| `/settings/appearance` | Appearance | Text size, light and dark | [ ] |
| `/settings/voice` | Voice | Remii's voice and read-aloud speed | [ ] |
| `/settings/privacy` | Privacy and data | What stays on the phone, what goes online, erase everything | [ ] |
| `/settings/report` | Report an issue | Send a problem report | [ ] |
| `/settings/help` | Help and support | Guides to using Remii, contact | [ ] |
| `/settings/about` | About and legal | Disclaimers, guide sources and licences, version | [ ] |
| `/settings/account` | Account | Optional sign-in, subscription | [ ] |
| `/dev` | All screens (development) | Index of every route for testing. Not part of the product | n/a |

### 1.6 System surfaces (outside the app)

| Surface | Purpose | Status |
| --- | --- | --- |
| Check-in notification | "Morning. Is the power back on?" with Yes and No, plan next steps actions | [ ] |
| Alert notification | Weather or safety alert with What to do | [ ] |
| Night-out check-in notification | "You've been at The Signal Room for 3 hours. Good to drive home?" with Get a ride and I'm good actions *(Phase 10)* | [ ] |
| Driving-home alert notification | "Telling Dana, Sam and Lee you're driving home" with Cancel for 10 seconds *(Phase 10)* | [ ] |
| Home screen widget | Plan readiness and one-tap SOS | [ ] |
| Share extension | Send a PDF or web page to Remii's library from another app | [ ] |

### 1.7 Night-out check-in and driving home (Phase 10, opened from a notification)

Off until the person turns it on at first run or in Settings. Place visits stay on the phone and are erased after 24 hours.

| Route | Screen | Notes | Status |
| --- | --- | --- | --- |
| `/check-in/drive` | Good to drive home? | Shown when the person leaves a bar, club, concert or stadium after a long stay they drove to. Fixed reviewed wording, never a judgement of fitness to drive. Get a ride home, I'm good to drive, Someone else is driving, Ask again in 30 min, Don't ask here. SOS in the header *(offline)* | [M] Night-out check-in — good to drive? |
| `/check-in/drive/ride` | Ride options | Call a contact, ask friends for a pickup, open Uber or Lyft, wait here. Saves the parking spot *(calling works offline, the rest online)* | [M] Night-out check-in — ride options |
| `/trip/confirm` | Driving-home alert | 10-second countdown with Cancel and Send now. Shows the exact message and how each friend gets it: Remii, text message or resqme app *(online)* | [M] Driving home — 10 seconds to cancel |
| `/trip` | Shared trip | Map, who was told, live location until arrival, Stop sharing. No questions while the car is moving. Friends get "is home" on arrival *(online)* | [M] Driving home — trip shared with friends |

---

## 2. Apple Watch app (native SwiftUI)

| Screen | Purpose | Reached from | Status |
| --- | --- | --- | --- |
| Home | Remii with Call, Quick asks and Speak buttons | App launch | [M] your design |
| Listening | Waveform and live transcript; cancel or send | Home, Speak | [M] |
| Answer | Short answer; Steps and read-aloud *(offline for saved guides)* | Listening, Quick asks | [M] |
| One step at a time | Step counter, progress bar, one instruction, Done | Answer, Alert, Guides | [M] |
| Quick asks | Power is out, Car trouble, Someone is hurt, I'm lost | Home, chat button | [M] |
| Call | Call 911, I can't talk, Call ICE 1 (first emergency contact), Talk to Remii | Home, phone button | [M] |
| Silent alert, hold to send | Says what is sent; Hold to send, or cancel *(Phase 9)* | Call, I can't talk | [M] |
| Silent alert sent | Sent time, agent's question with Yes and No, Call 911 | Silent alert, hold to send | [M] |
| Scheduled check-in | Question with Yes and No, plan next steps | Notification | [M] |
| Alert | Advisory text with What to do | Notification | [M] |
| Good to drive? | Night-out check-in with Get a ride and I'm good to drive *(Phase 10)* | Notification | [M] |
| Telling friends | 10-second countdown; Cancel or Send now *(Phase 10)* | Good to drive?, or automatic when the drive starts | [M] |
| Offline guides | Guides stored on the watch | Scroll down from Home | [M] |
| Complication | Remii face; tap opens Home | Watch face | [ ] |
| Phone not reachable | Explains that only saved guides are available | Automatic | [ ] |

---

## 3. Main paths through the app

1. **Outage at night (offline).** Chat → Remii's steps → user reports back → check-in scheduled → next morning notification → Chat.
2. **Car kit (online).** Chat or Ideas → product cards → resqme.com → Add all to my Vehicle plan → Plans.
3. **Emergency.** SOS button → Emergency SOS → Call 911 or Emergency steps → Contacts alerted.
3a. **Can't speak.** SOS button → Emergency SOS → I can't talk → hold to send → status and chat with the safety agent. Call 911 stays one tap away on every step.
4. **Preparing for a trip.** Briefing item → Discuss → Library → guides synced to watch → Watch, Offline guides.
5. **Building trust.** Remii profile → About you → Memory → erase an item.
6. **Night out.** Drive to a venue → stay 90 minutes or more → notification on leaving → Good to drive home? → Get a ride home (ride options), or I'm good to drive → 10 seconds to cancel → friends told → shared trip → home.
