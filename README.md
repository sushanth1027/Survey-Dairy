# Prashanth SurveyBook · ಪ್ರಶಾಂತ್ ಸರ್ವೆಬುಕ್

A field visit planner in English and Kannada. Choose a day, record the village and survey number, and upload a JPG, PNG or PDF sketch. The planner groups visits by morning and afternoon using Indian Standard Time.

## Storage and scope

The site is a prototype with illustrative visits. Use sample data while testing. Each browser stores its own diary in IndexedDB. There is no server database or cross-device sync. A different site address has separate storage. Clearing browser data removes entries. In Diary settings you can remove the samples or export a JSON copy of the current diary. Keep the export private.

## Deployment

Serve the contents of `dist` as static files. The Cloudflare Pages build output directory is `dist`. The site has no runtime dependencies. Rebuild the downloadable demo with `node build-demo.mjs` whenever the source changes. The generated HTML includes the bundled illustrations, scripts and fonts, along with their license notices. It uses the sample dataset only.

For local testing, run `python3 -m http.server 8080 --directory dist` and open [localhost](http://localhost:8080).

## Cloudflare D1 private mode

Use the production Pages D1 binding SURVEY_DB and the schema in schema.sql. Deploy dist including _worker.js and _routes.json. Run node test.mjs with Node 24 for the in-memory SQLite tests.

Public mode remains browser-local. Private mode needs an internet connection. It saves each survey with one original attachment up to 15 MiB. It loads records with thumbnails in pages of 32, fetching originals on demand. Avoid large photos. This version does not have background offline sync, automatic exports or an independent backup system.

Access is closed by default. A user generates a random key under Diary settings → Optional cloud sync → Sign in → Request access. They must store that key privately and give only the approval ID to a trusted administrator through a verified channel. An administrator grants access by inserting the approval ID as key_hash and a distinct, stable owner_id into diary_access. Never insert the raw key. Disable a lost key by setting enabled to 0 before granting a replacement with the same owner_id. Anyone with the raw key has access. No client records, private keys or approval IDs belong in this repository.


## Field dashboard

The redesigned app includes a responsive forest-green dashboard, dark mode, a week selector, completion statistics, monthly charts, fast actions for calling, navigating, rescheduling and completing an appointment, and an optional GPS field in the common survey form. No government/private labels or payment fields are added. GPS readings require browser permission and HTTPS (or localhost); only manually saved coordinates become part of each record. The locations view shows a coordinate overview, not a cadastral or street map. Navigation opens Google Maps only when selected. Existing storage keys, records and D1 authentication remain unchanged.

## Mobile motion update

The Forest Emerald palette stays unchanged. The hero adds a lightweight WebP panorama, subtle landscape movement, animated parcel scan, rotating beam, time-of-day lighting, and a pause/play control. It respects reduced-motion preferences and pauses when the tab is hidden. The mobile interface uses larger touch targets, a persistent Add button, and bottom-sheet dialogs. Cloud sync remains optional under Diary settings; the main screen shows storage status only. No database schema or authentication changes are required.

## Personalized branding

The app uses the Prashanth SurveyBook name and a personalized greeting. An optional deployment-only portrait may be provided in dist/prashanth-portrait.webp; the public repository and portable demo use the neutral mark fallback. The website-specific portrait is not tracked in public source control. For an explicitly approved portrait-bearing deployment demo, run INCLUDE_OWNER_PORTRAIT=1 node build-demo.mjs. The existing URL, local storage keys, and database are unchanged.

## Field enhancements

The Forest Emerald interface includes a dismissible once-per-tab welcome, Soft Emerald buttons, connected timelines, swipeable weeks with completion markers, animated counts, and feedback after successful completion. Reduced motion skips the entrance and celebrations. Open an existing sketch to zoom or share it on supported devices. Use the edit control to replace or remove it. PDF preview uses the browser viewer, with download available separately.

Field weather is optional. Only pressing the location or refresh button requests device location and sends coordinates rounded to two decimals to Open-Meteo. The displayed forecast is for the current device area, with a timestamp in IST and the highest hourly precipitation probability for the next three forecast hours. Results are kept in memory. No survey records are sent. Check Open-Meteo usage terms before commercial deployment. The demo uses the same opt-in weather request.
