# Survey Diary · ಸರ್ವೆ ಡೈರಿ

A field visit planner in English and Kannada. Choose a day, record the village and survey number, and upload a JPG, PNG or PDF sketch. The planner groups visits by morning and afternoon using Indian Standard Time.

## Storage and scope

The site is a prototype with illustrative visits. Use sample data while testing. Each browser stores its own diary in IndexedDB. There is no server database or cross-device sync. A different site address has separate storage. Clearing browser data removes entries. In Diary settings you can remove the samples or export a JSON copy of the current diary. Keep the export private.

## Deployment

Serve the contents of `dist` as static files. The Cloudflare Pages build output directory is `dist`. The site has no runtime dependencies. Rebuild the downloadable demo with `node build-demo.mjs` whenever the source changes. The generated HTML includes the bundled illustrations, scripts and fonts, along with their license notices. It uses the sample dataset only.

For local testing, run `python3 -m http.server 8080 --directory dist` and open [localhost](http://localhost:8080).

## Cloudflare D1 private mode

Use the production Pages D1 binding SURVEY_DB and the schema in schema.sql. Deploy dist including _worker.js and _routes.json. Run node test.mjs with Node 24 for the in-memory SQLite tests.

Public mode remains browser-local. Private mode needs an internet connection. It saves each survey with one original attachment up to 1 MiB. It loads records with thumbnails in pages of 32, fetching originals on demand. Avoid large photos. This version does not have background offline sync, automatic exports or an independent backup system.

Access is closed by default. A user generates a random key under Open private diary → Request access. They must store that key privately and give only the approval ID to a trusted administrator through a verified channel. An administrator grants access by inserting the approval ID as key_hash and a distinct, stable owner_id into diary_access. Never insert the raw key. Disable a lost key by setting enabled to 0 before granting a replacement with the same owner_id. Anyone with the raw key has access. No client records, private keys or approval IDs belong in this repository.
