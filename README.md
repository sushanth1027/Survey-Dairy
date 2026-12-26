# Survey Diary · ಸರ್ವೆ ಡೈರಿ

A field visit planner in English and Kannada. Choose a day, record the village and survey number, and draw or attach a field sketch. The planner groups visits by morning and afternoon using Indian Standard Time.

## Storage and scope

The site is a prototype with illustrative visits. Use sample data while testing. Each browser stores its own diary in IndexedDB. There is no server database or cross-device sync. A different site address has separate storage. Clearing browser data removes entries. In Diary settings you can remove the samples or export a JSON copy of the current diary. Keep the export private.

## Deployment

Serve the contents of `dist` as static files. The Cloudflare Pages build output directory is `dist`. The site has no runtime dependencies. Rebuild the downloadable demo with `node build-demo.mjs` whenever the source changes. The generated HTML includes the bundled illustrations, scripts and fonts, along with their license notices. It uses the sample dataset only.

For local testing, run `python3 -m http.server 8080 --directory dist` and open [localhost](http://localhost:8080).
