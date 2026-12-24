# Required Code0 activities

The provided project was not developed with your locally installed Code0 extension. The assessment mandates actual Code0 use and independent verification. The following are recommended activities, not claims about work completed.

## Quick legitimate workflow (approximately 15–25 minutes depending on setup)

Open the extracted ShipSignal folder in VS Code and install the Code0 extension using the link from the hiring email. Open its interface and use it during the development/review process. Record the prompts and actual results, including any changes you choose to make.

### Activity 1 — Validate bad inputs

Open `server/src/utils/validation.js` and `server/test/readiness.test.js`.

Prompt: "Review this validation module for missing edge cases. Suggest one concrete improvement and an automated test. Explain why the existing validation is or is not sufficient."

Independent verification: run `npm test`. Inspect the suggested change; test blank title, impossible date and wrong environment. If you adopt a change, rerun tests.

Record: what it suggested, what you accepted or rejected, tests observed, actual final change.

### Activity 2 — Review readiness and blockers

Open `server/src/utils/readiness.js` and `server/src/services/releaseService.js`.

Prompt: "Check this readiness algorithm for empty checklists, rounding, incomplete blockers and completed checks. Suggest a useful missing test or explain any bug."

Independent verification: manually calculate 4/5 = 80%, with no unresolved blockers → In progress; all five complete → Ready; add an incomplete required check → Blocked. Verify these transitions in the app and test runner.

Record the real suggestion, verification, and outcome.

### Activity 3 — Review REST API and frontend updates

Open `server/src/routes/releases.js`, `server/src/app.js` and `client/src/App.jsx`.

Prompt: "Trace checklist updates from React through Express to persistence. Suggest a small improvement to handling invalid responses, repeated requests or UI error states, without adding unnecessary dependencies."

Independent verification: run the UI, add a release and toggle a checklist item; confirm the value remains after refreshing in MongoDB mode. Inspect the returned JSON via DevTools Network. Run tests again if code changed.

Record the actual feedback and outcome.

### Optional Activity 4 — Documentation or test coverage

Ask Code0 to check the install steps or propose an additional API test for deleting the last checklist item. Verify it by actually running the commands / tests. Add it only if useful.

## Complete the README

Replace the pending Code0 table with 3–5 honest entries, each covering: activity, actual assistance, independent verification, final outcome. Even rejected suggestions are legitimate review activities when the rejection and reasoning are documented. Keep any screenshots or extension activity evidence you may need. Remove the pending instructions once completed.

Do not claim Code0 generated or reviewed anything it did not actually do.
