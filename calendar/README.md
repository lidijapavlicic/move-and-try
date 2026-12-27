# MOVE&TRY calendar

The Croatian calendar (`/hr/calendar.html`) and English calendar (`/calendar.html`) use the same event source: `/data/calendar.json`. The NEXT shortcut opens the Croatian page with `?audience=next`; the main site uses the all-events view. Visitors can switch between all, MOVE&TRY and NEXT. No event is published by this release.

To publish a confirmed event, append an object to the `events` array with the following fields:

- `id`: unique stable identifier.
- `published`: true only when ready to publish.
- `date`: confirmed local calendar date in YYYY-MM-DD format (Europe/Zagreb).
- `audience`: `main`, `next` or `both`.
- `title`: localized object `{ "hr": "...", "en": "..." }` (Croatian required).
- Optional: `type` (`workshop`, `gathering`, `experience`, or other), `time`, `organizer`, `city`, `location`, `price`, `description`, `url`, `image`. Text fields accept either a string or the same localized object. URLs accept root-relative site paths and HTTP(S) links. Prefer Croatian source text and add an English translation when available.

An event marked `next` appears in the all-events and NEXT views; `both` appears in all three views. Do not copy the same event into multiple records. The legacy workshop ticker remains untouched and is not the calendar's source; migrate legacy entries only after confirmation, to avoid displaying old or unapproved dates.
