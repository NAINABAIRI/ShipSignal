# Interview explanation

## 30-second pitch
"ShipSignal is a MERN release-readiness dashboard designed for engineering teams. Before a deployment, engineers can create a release and track standardized or custom preflight checks. The status is computed by the backend, so incomplete required checks block a release even if its percentage is high. I used React for UI, Express/Node for REST APIs, and MongoDB with Mongoose for release and checklist persistence."

## Essential questions

**Why MongoDB?** The release and its bounded checklist are usually read together. Embedded tasks keep the data in a single aggregate, while each task still gets an ID. This avoids unnecessary joins for this use case.

**Why use a service layer?** Routes stay focused on HTTP and delegate validation and business rules. The injected repository allows tests to execute the same logic without requiring MongoDB for every unit test.

**Why calculate readiness on read/update?** Completed and blocking flags are the source of truth. Storing a separate readiness number could become inconsistent. Computing it is cheap for a checklist capped at 30 items.

**How is the app structured?** React App maintains server data and UI state. API helper calls Express routes. Routes call a service; service validates data and calls the repository; repository uses Mongoose models to persist to MongoDB. Responses include derived status.

**What happens when a task is checked?** React sends PATCH with a boolean. The server validates release/task IDs and boolean, locates the nested task, saves the document, calculates readiness, and returns the updated release. React replaces its existing release state.

**How are errors handled?** Validations reject blank/oversized strings, invalid enums, dates, and non-boolean fields. 404 indicates missing resources, 409 indicates conflicting saves, 500 is unexpected. The UI shows meaningful API messages.

**How did you test?** Read and run the unit/API tests, verify workflows in the browser, and run the optional MongoDB-specific integration test against a real database. Be honest about which tests you personally ran.

**What would you improve?** Authentication and roles for release owners, an audit trail for checklist edits, webhook integration with CI/CD, pagination, and notifications. Explain that this is a focused prototype rather than a production deployment system.

**Where did Code0 help?** Describe the 3–5 activities you actually performed and what you tested independently.

## Important files to review
- server/src/index.js — database connection and server startup
- server/src/models/Release.js — schema and validation
- server/src/services/releaseService.js — core logic
- server/src/utils/readiness.js — status algorithm
- server/src/routes/releases.js — HTTP endpoints
- server/src/app.js — middleware and error handling
- client/src/App.jsx — state and data flow
- client/src/lib/api.js — fetch wrapper
- client/src/components/ReleaseDetail.jsx — checklist UI
