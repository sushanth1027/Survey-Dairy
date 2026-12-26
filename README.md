# Prashanth SurveyBook · ಪ್ರಶಾಂತ್ ಸರ್ವೆಬುಕ್

A field visit planner in English and Kannada. Choose a day, record the village and survey number, and upload a JPG, PNG or PDF sketch. The planner groups visits by morning and afternoon using Indian Standard Time.

## Storage and scope

The live app requires a username and password and saves survey data only to Cloudflare D1. Sessions last up to 12 hours, or 30 days with Remember me. Refresh the diary to see changes made by other users. A failed save does not create an offline copy. Keep the form open and retry.

To recover older records, use the original browser profile on the same site. Sign in, choose Recover old visits, check the date and name, and copy one visit at a time. The original remains untouched. Already imported IDs are excluded. Do not clear browser data until recovery is verified.

## Deployment

Bind SURVEY_DB to the production D1 database and apply schema.sql. Deploy dist with _worker.js and _routes.json. Exclude SurveyDiary-Demo.html from production. That separate offline demo uses sample records and browser storage. Run node test.mjs and node test-cloud.cjs with Node 24.

Each user opens a private setup link once on the production origin to choose a password. Keep setup hashes and access identifiers in the private D1 book_invites table. The two users share one owner ID. Disable an account by setting its diary_access enabled flag to zero.

## Field dashboard

The redesigned app includes a responsive forest-green dashboard, dark mode, a week selector, completion statistics, monthly charts, fast actions for calling, navigating, rescheduling and completing an appointment, and an optional GPS field in the common survey form. No government/private labels or payment fields are added. GPS readings require browser permission and HTTPS (or localhost); only manually saved coordinates become part of each record. The locations view shows a coordinate overview, not a cadastral or street map. Navigation opens Google Maps only when selected. Existing storage keys, records and D1 authentication remain unchanged.

## Mobile motion update

The Forest Emerald palette stays unchanged. The hero adds a lightweight WebP panorama, subtle landscape movement, animated parcel scan, rotating beam, time-of-day lighting, and a pause/play control. It respects reduced-motion preferences and pauses when the tab is hidden. The mobile interface uses larger touch targets, a persistent Add button, and bottom-sheet dialogs. Cloud sync remains optional under Diary settings; the main screen shows storage status only. No database schema or authentication changes are required.

## Personalized branding

The app uses the Prashanth SurveyBook name and a personalized greeting. An optional deployment-only portrait may be provided in dist/prashanth-portrait.webp; the public repository and portable demo use the neutral mark fallback. The website-specific portrait is not tracked in public source control. For an explicitly approved portrait-bearing deployment demo, run INCLUDE_OWNER_PORTRAIT=1 node build-demo.mjs. The existing URL, local storage keys, and database are unchanged.

## Field enhancements

The Forest Emerald interface includes a dismissible once-per-tab welcome, Soft Emerald buttons, connected timelines, swipeable weeks with completion markers, animated counts, and feedback after successful completion. Reduced motion skips the entrance and celebrations. Open an existing sketch to zoom or share it on supported devices. Use the edit control to replace or remove it. PDF preview uses the browser viewer, with download available separately.

Field weather is optional. Only pressing the location or refresh button requests device location and sends coordinates rounded to two decimals to Open-Meteo. The displayed forecast is for the current device area, with a timestamp in IST and the highest hourly precipitation probability for the next three forecast hours. Results are kept in memory. No survey records are sent. Check Open-Meteo usage terms before commercial deployment. The demo uses the same opt-in weather request.

## Password help

Both users can change their password under Diary settings. Sushanth can generate a one-time 15-minute reset link for Prashanth after confirming his own password. A new link supersedes any previous link. Changing a password ends that account’s prior sessions.

For owner recovery, the verified Cloudflare account administrator can generate a fresh random 32-byte token encoded as lowercase hex, store only the SHA-256 hex digest of the token text in book_resets for login sushanth with expires set to unixepoch()+900, and privately deliver the production URL with fragment #reset=sushanth.TOKEN. Keep the original invitation and access mapping unchanged.
