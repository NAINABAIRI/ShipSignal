# Verification notes

## Completed checks

- npm installation succeeded.
- npm test: 12 tests passed (9 backend including Mongoose schema validation, 3 frontend filtering/statistics).
- npm run build: React production bundle succeeded.
- Browser screenshots captured from the built app served by Express with the temporary demo repository.
- Browser smoke workflow passed: create release, complete all checklist items, add and complete a new blocker, edit, search, delete; no uncaught page errors. Responsive viewport 390 × 844 checked for horizontal overflow.
- The API workflow test exercises create, read, edit, checklist completion and status change, addition/removal of a blocker, deletion, and invalid/missing resources through HTTP. It uses the injected memory repository rather than a running MongoDB server.

## Pending before assessment submission

- Actual MongoDB server integration: MongoDB binaries could not start in the development sandbox. Run the included integration test against your own local MongoDB as described in README. Then verify persistence by refreshing the real MongoDB-backed app.
- Mandatory Code0 activities: perform and document genuine use in your VS Code; no Code0 usage has been claimed.
- Public GitHub repo: create and push from your GitHub account, then verify CI actually runs. The workflow file is included but has not yet run on GitHub.

The optional browser script is in `scripts/browser-smoke.py`. To reproduce the browser check, build the application, start a fresh temporary demo server using `npm run demo -w server`, then in another terminal use Python with Playwright installed (`pip install playwright`, `python -m playwright install chromium`) and run `python scripts/browser-smoke.py`. This is not required for normal Node.js development.
