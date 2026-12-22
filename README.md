<div align="center">
  <img src="public/img/mark.svg" width="56" alt="Byline logo" />
  <h1>Byline</h1>
  <p><strong>The newsroom workspace that checks its work.</strong></p>
  <p>Product design and frontend for an AI workspace where reporters draft, transcribe and fact-check,<br />and an editor signs off before anything is published.</p>
  <p>
    <img src="https://img.shields.io/badge/React_19-17171A?logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-17171A?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-17171A?logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Designed_in_Figma-17171A?logo=figma&logoColor=white" alt="Designed in Figma" />
  </p>
</div>

![Byline landing page](docs/screenshots/landing.png)

## About the project

Reporters can't publish what they can't source, and most AI writing tools hide where an answer came from. Byline is my take on the opposite: every claim shows its evidence, agents only suggest, and a person makes the final call.

I designed the product in Figma, from the brand mark to 18 screens, then built the frontend in React and TypeScript.

**Role:** Product designer and frontend developer
**Scope:** Brand identity, UX, UI design, design tokens, responsive frontend

## Screens

| Home | Inbox |
| --- | --- |
| ![Home](docs/screenshots/home.png) | ![Inbox](docs/screenshots/inbox.png) |
| **Story and claim review** | **Fact-checker agent** |
| ![Story](docs/screenshots/story.png) | ![Fact-checker](docs/screenshots/fact-checker.png) |
| **Workflow editor** | **Calendar** |
| ![Workflow editor](docs/screenshots/flow-editor.png) | ![Calendar](docs/screenshots/calendar.png) |
| **Planning board** | **Monitors** |
| ![Planning board](docs/screenshots/board.png) | ![Monitors](docs/screenshots/monitors.png) |
| **Source vault** | **Billing** |
| ![Source vault](docs/screenshots/source-vault.png) | ![Billing](docs/screenshots/billing.png) |

### Sign in

![Sign in](docs/screenshots/sign-in.png)

### On a phone

![Byline on a phone](docs/screenshots/mobile.png)

## Design decisions

- **Evidence before confidence.** Claims are grouped as conflicting, single-source or supported, always next to the source. There is no AI "confidence score" to misread.
- **People approve, agents suggest.** Anything an agent wants to do lands in one inbox with a clear approve action, and inbox approvals can be undone.
- **Quiet by default.** A neutral canvas, one accent blue and small coloured tags mean colour always carries meaning.
- **Two voices in type.** Source Serif 4 is used for journalism, such as headlines, quotes and claims. Geist is used for the interface.

## What you can do in it

- Review, fix and approve claims, and see the result across Home, Inbox and the story
- Create, edit, filter and archive stories
- Chat with agents, edit their skills and set what they may do alone
- Test-run an interview workflow step by step
- Plan in a calendar, a drag-and-drop board or a list
- Watch public pages for changes with a redline view
- Search everything with <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>K</kbd>

## Built with

- **React 19 and TypeScript**, bundled with Vite
- **React Router** for navigation
- **Plain CSS** with design tokens, and no UI library
- Hand-built menus, dialogs, tabs and toggles with keyboard support

## Run it locally

You need a recent version of Node.js (22.12 or later).

```bash
npm install
npm run dev
```

Open http://localhost:5178. To create a production build, run `npm run build`.

## Project structure

```text
src/
  screens/      One file per screen
  components/   Shared UI, app shell and prompt box
  styles/       Design tokens, base, app and landing styles
  data.ts       Sample content
  store.tsx     App state and actions
```

## Status

This is a frontend concept without a backend. Data resets on reload, agent replies are scripted, and integrations are placeholders. Byline is fictional: the people, newsrooms, testimonials, prices and security certifications shown are sample content.

---

Designed and built by [@lianazenin-sudo](https://github.com/lianazenin-sudo)
