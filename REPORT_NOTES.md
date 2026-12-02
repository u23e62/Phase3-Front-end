# Report notes: TutorConnect Phase 3 redesign

Paste-ready text for the Google Doc. Screenshots are in `screenshots/` (1440 px wide, plus two phone-sized ones).

## 1. Prototype screenshots and descriptions

| # | Screenshot | Description |
|---|---|---|
| 1 | `01-search.png` | The home page opens straight to the tutor search, showing all 12 tutors with photos, ratings, the class they teach, and their next open time. A banner shows how many tutors are free right now, as a shortcut to Help Me Now. |
| 2 | `02-search-filtered.png` | Selecting the Math subject chip narrows the list to math tutors instantly. Each chip shows how many tutors it contains, so students know before clicking. |
| 3 | `03-search-empty.png` | When a search has no matches, the page explains what happened and suggests searching by course or professor, with one button to show all tutors again. |
| 4 | `04-tutor-profile.png` | A tutor's profile shows their photo, rating, bio, the classes they tutor (with the professor and grade they earned), weekly availability, and student reviews. The booking panel stays in view on the right. |
| 5 | `05-schedule.png` | Step 1 of booking: the student picks one of the tutor's open times and chooses in person or online. Continue stays disabled until a time is chosen. |
| 6 | `06-booking-review.png` | Step 2: a summary of tutor, class, time, and place, with "Are you sure you want to proceed?" before confirming. Back returns to the time choice. |
| 7 | `07-booking-confirmed.png` | The booking is confirmed with an animated checkmark and a plain summary of the session, then the student can return to the tutor list. |
| 8 | `08-help-me-now.png` | Help Me Now opens a side panel listing tutors who can start within minutes, with each tutor's typical response time and a one-click Request button. |
| 9 | `09-help-me-now-sent.png` | After requesting, the student sees who they asked and what happens next, and can cancel the request. |
| 10 | `10-login-error.png` | Login accepts only SFSU emails. Using a non-SFSU address shows a clear error explaining the rule. |
| 11 | `11-register.png` | Sign-up asks for first name, last name, SFSU email, and password, and explains any missing or invalid field right above the button. |
| 12 | `12-profile-edit.png` | After logging in, students manage their profile in four tabs: Profile, Classes, Availability, and Sessions. |
| 13 | `13-add-class.png` | To become a tutor for a class, a student picks the class, then the section and professor (unlocked once a class is chosen), and attaches a transcript PDF that only administrators can see. |
| 14 | `14-admin-review.png` | Administrators review tutor applications, including the applicant's class, section, grade, and transcript, then approve or reject them. |
| 15 | `15-messages-inbox.png` | The inbox lists conversations with tutors, showing the latest message and marking unread ones. |
| 16 | `16-message-thread.png` | Opening a conversation shows the full thread. Sent messages slide in, a "Message sent." toast confirms delivery, and the tutor's reply appears after a typing indicator. |
| 17 | `17-mobile-search.png` | On a phone the layout stacks into one column, and the subject chips scroll sideways. |
| 18 | `18-mobile-profile.png` | Tutor profiles and booking also work on a phone-sized screen. |

## 2. Laws of Simplicity (John Maeda) applied

| Law | How the prototype applies it |
|---|---|
| **1. Reduce** | Each screen has one primary action in the accent color (Search, Book session, Request, Submit for review). Sign-up asks for only four fields, and booking needs only a time and a place. |
| **2. Organize** | Tutors are grouped by subject chips that show counts. Profiles follow the same order every time: about, classes, availability, reviews. The profile page splits settings into four tabs instead of one long form. |
| **3. Time** | Search results appear as soon as the page opens, with no extra click. Booking takes three short steps on the same page, so students never lose the tutor's context. Help Me Now skips scheduling entirely for urgent help. |
| **4. Learn** | Patterns repeat everywhere: cards look and behave the same, buttons keep the same names through a flow, and every step has a Cancel or Back. Example searches in the search box teach what can be searched. |
| **5. Differences** | The design is mostly quiet neutrals, so the few colors carry meaning: purple only for primary actions, green only for "available now", gold only for ratings. |
| **6. Context** | Generous whitespace and a narrow line length keep pages calm. The booking panel stays beside the profile, so students choose a time while still seeing who they're booking. |
| **7. Emotion** | Real photos of tutors make the service feel human. Small, purposeful animations (cards rising on hover, the booking checkmark, messages sliding in) give feedback without distraction. |
| **8. Trust** | Accounts require an SFSU email. Transcripts are labeled "only administrators can see your transcript". Tutors show the grade they earned, and the demo clearly says what is simulated. |
| **9. Failure** | Errors say what went wrong and how to fix it ("Login requires a valid @sfsu.edu email address."). Empty searches suggest what to try next, and a booking can be stepped back at any point. |
| **10. The One** | "Subtract the obvious, add the meaningful": we removed the old busy colors and extra screens and kept what helps a student find a tutor and get help fast. |

## 3. Functionality testing

Run in Chrome against the production build (`Open Frontend.cmd`), automated with Playwright. All 35 checks passed, with no console errors.

| Feature | Steps | Expected | Result |
|---|---|---|---|
| Search on load | Open the site | 12 tutors are listed | Pass |
| Subject filter | Select Math | 3 math tutors shown | Pass |
| Search by professor | Search "Rivera" | 2 tutors shown | Pass |
| Search by course | Search "csc220" | Priya Okafor shown | Pass |
| Empty search | Search a nonsense term | Helpful empty state with a reset button | Pass |
| Tutor profile | Select a tutor card | Profile opens at /tutor/&lt;name&gt; | Pass |
| Booking: time | Book session | Continue disabled until a time is chosen | Pass |
| Booking: review | Continue | Summary with "Are you sure you want to proceed?" | Pass |
| Booking: confirm | Confirm booking | "Session booked" confirmation | Pass |
| Browser navigation | Back and Forward buttons | Moves between search and profile | Pass |
| Help Me Now | Select Help Me Now | Panel lists available tutors | Pass |
| Help Me Now request | Request a tutor | "Request sent" confirmation | Pass |
| Help Me Now close | Press Esc | Panel closes | Pass |
| Login validation | Empty fields; then a look-alike address (student@mysfsu.edu) | Matching error messages | Pass |
| Register validation | Empty fields; then a gmail address | Matching error messages | Pass |
| Login success | SFSU email and password | "Logged in as … (Prototype Mode)", then profile | Pass |
| Save profile | Edit name, Save | "Profile saved"; header name and initials update | Pass |
| Booked sessions | Sessions tab | The booking made earlier is listed | Pass |
| Availability | Toggle a block, Save | Count updates, "Availability saved" | Pass |
| Add a class | Choose class, section, PDF | Section unlocks after class; file attached | Pass |
| Add a class submit | Submit for review | Class listed as "Pending review" | Pass |
| Admin queue | Review applications | New application appears in the queue | Pass |
| Approve / reject | Approve, then Reject | Statuses and confirmation messages update | Pass |
| Messages inbox | Open Messages | Inbox with conversations | Pass |
| Send a message | Write and send | "Message sent.", tutor reply arrives | Pass |
| Log out | Account menu, Log out | Returns to search | Pass |
| Login required | Visit /messages logged out | Redirected to login | Pass |
| Deep link refresh | Reload /tutor/leo-santos | Profile loads | Pass |
| Keyboard | Press Tab on load | "Skip to content" is the first stop | Pass |
| Phone layout | 390 px wide, search and profile | No sideways scrolling | Pass |
| Reduced motion | OS "reduce motion" on | Features work, movement is toned down | Pass |

## 4. What changed in the redesign

- **Rebuilt from source.** The old repo only had a compiled bundle, so the front end was rebuilt in React with the source included (`app/`). It still opens with `Open Frontend.cmd`.
- **Calmer visual design.** One accent color, one typeface (Schibsted Grotesk), consistent spacing and corners. This replaces the busy palette the team flagged.
- **Real tutor photos.** Licensed Unsplash portraits instead of initials (credited in `CREDITS.md`).
- **More realistic sample data.** 12 tutors across five subjects, with ratings, reviews, availability, and real SFSU course codes. The original three tutors are kept.
- **Booking on one page.** Profile → time → review → confirmed, without leaving the tutor's page.
- **Help Me Now built in.** It was an add-on script; it's now part of the app, with a live indicator and a confirmation step.
- **Clearer admin review.** Approve/Reject used to appear on any tutor profile after login. It's now a dedicated "Review applications" page that receives the classes students submit.
- **Purposeful animation.** Page-load entrance, card hover, filtering, photo morph from card to profile, booking steps, confirmations, toasts, and messages. All of it respects the reduce-motion setting.
- **Accessibility.** Keyboard navigation everywhere, visible focus, labeled fields, dialogs that trap focus and close with Esc, and a skip link.
- **Real page addresses.** Back and Forward work, and pages can be refreshed or shared.
