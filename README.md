# TutorConnect

An interactive front-end prototype of a peer-tutoring site for SFSU students, built for CSC 642/842 Phase 3. Students search for tutors, book sessions, request immediate help, and message tutors. Tutors apply to teach a class, and an administrator approves them.

Everything runs in the browser with sample data. Nothing is sent to a server, and refreshing the page resets the demo.

## Open the prototype

You need [Node.js](https://nodejs.org) (LTS).

1. Double-click **Open Frontend.cmd**.
2. Your browser opens the site. Keep the launcher window open while browsing, and close it to stop the preview.

Or run `node serve.cjs --open` from this folder.

For a demo login, use any email ending in `@sfsu.edu` with any password.

## What to try

| Feature | How |
|---|---|
| Search and filter | Use the subject chips, or search by course, tutor, or professor (try "CSC 220" or "Rivera") |
| Tutor profile and booking | Select a tutor card, then Book session. Choose a time, confirm, and see the confirmation |
| Help Me Now | The dark button at the bottom right lists tutors free right now. Request one |
| Accounts | Log in or sign up (SFSU emails only). Logging in opens your profile |
| Profile | Edit your details, availability, and booked sessions. Add a class with a transcript PDF |
| Admin review | Account menu, then Review applications. Approve or reject tutor applications |
| Messages | Account menu, then Messages. Open a conversation and reply; the tutor answers back |

## Project layout

- `app/`: source code (React 19, Vite, Tailwind CSS 4, Motion).
- `site/`: the production build that `serve.cjs` serves. **Don't edit it by hand**; rebuild instead.
- `serve.cjs`: a tiny local server, launched by `Open Frontend.cmd`.
- `screenshots/`: one screenshot per screen, used in the report.
- `CREDITS.md`: photo and font licenses.
- `fallback/`: leftover pages from an earlier course milestone (not part of the prototype).

## Develop and rebuild

```bash
cd app
npm install
npm run dev      # live-reloading dev server at http://localhost:5173
npm run build    # writes the production build into ../site
```

All sample data (tutors, classes, messages, applications) lives in `app/src/lib/data.js`.
