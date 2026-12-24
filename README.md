# ShipSignal

**Deployment readiness, without the spreadsheet.**

ShipSignal is a compact MERN application for engineering teams to track the operational checks required before releasing software. It replaces scattered release notes and manual checklists with a central release board that makes incomplete blockers visible.

## Problem and solution

A release may seem almost finished even while an essential check—such as passing CI or preparing rollback instructions—is incomplete. ShipSignal distinguishes between overall checklist completion and deployment readiness. Every release starts with a five-item checklist; users can customize it, complete checks, and see status update immediately.

## Features

- Create, view, edit and delete releases with service, owner, environment, priority, target date and description.
- Standard preflight checklist: CI, migration review, smoke tests, rollback plan and monitoring.
- Add or remove custom checklist items and mark them complete; identify which items block deployment.
- Automatically calculate completion percentage and status: **Blocked**, **In progress**, or **Ready**.
- Dashboard totals and case-insensitive search, status filters and environment filters.
- MongoDB persistence, structured REST API, validated inputs and meaningful error responses.
- Responsive React interface, optional seeded demo, automated tests and CI workflow.

### Readiness rules

`progress = round(completed checks / total checks × 100)`

1. Ready: all checks are completed (and checklist is nonempty).
2. Blocked: any required check remains incomplete.
3. In progress: at least one non-blocking check is incomplete, with no open required checks.

This is a checklist-based indicator, not a claim that deployment is inherently safe. A high percentage does not override a blocker.

## Tech stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React, Vite, CSS, Lucide icons | Dashboard, forms, search, API calls |
| Backend | Node.js, Express | HTTP API and error handling |
| Database | MongoDB, Mongoose | Release documents and embedded checklist items |
| Testing | Node.js test runner, HTTP fetch | Readiness, validation, API flows, filtering |
| CI | GitHub Actions | Test, build and isolated MongoDB integration |

Node.js 22 LTS recommended (minimum 20.19). MongoDB 7+ recommended, running locally or via a MongoDB Atlas connection string.

## Architecture

```mermaid
flowchart LR
    A[React UI] -->|JSON HTTP| B[Express routes]
    B --> C[Release service]
    C --> D[Validation + readiness calculation]
    C --> E[Mongo repository]
    E --> F[(MongoDB)]
    C --> G[Memory repository]
    G -. demo and tests only .-> H[(Temporary memory)]
```

The route layer delegates HTTP operations to a service. The service validates request bodies, applies business rules, and calls a repository. The normal entrypoint uses Mongoose and MongoDB. The demo/test entrypoint injects a temporary in-memory repository; it is not the persistent MERN mode. Readiness is computed on API responses instead of storing redundant fields.

```text
ShipSignal/
  client/
    src/
      components/       # Release board, details, forms
      lib/              # API client, filtering, UI tests
      App.jsx           # Shared application state
      styles.css        # Responsive UI
  server/
    src/
      config/           # Database connection
      models/           # Mongoose schema
      routes/           # Express REST endpoints
      services/         # Business logic and repositories
      utils/            # Validation and readiness rules
      app.js            # Express configuration
      index.js          # MongoDB app entry point
      seed.js           # Optional sample data
      demo.js           # Optional temporary memory mode
    test/               # HTTP + unit tests
    integration/        # MongoDB-specific test
  docs/                 # Project screenshots and verification notes
  .github/workflows/    # CI pipeline
  package.json          # npm workspaces and commands
```

### Data model

One **Release** document contains title, service, owner, environment (Development/Staging/Production), priority (Low/Medium/High), description, target date, timestamps and an array of checklist tasks. Each embedded task has its own ID, label, completed flag and blocking flag. Embedding suits the small bounded checklist (maximum 30 items), since all checks are read and updated with their parent release. Optimistic concurrency rejects overlapping Mongoose saves with a 409 response.

## Run locally (persistent MongoDB mode)

1. Install Node.js and MongoDB. Start MongoDB locally, or use an Atlas URI.
2. From the extracted project root, install packages:

```bash
npm ci
```

3. Copy `server/.env.example` to `server/.env`. On Windows PowerShell:

```powershell
Copy-Item server/.env.example server/.env
```

   The default is `MONGODB_URI=mongodb://127.0.0.1:27017/shipsignal`. Change only if your MongoDB URI differs. Never commit the real `.env`.

4. Optionally seed the database (skips seeding if releases already exist):

```bash
npm run seed
```

5. Run both servers:

```bash
npm run dev
```

- Web app: http://localhost:5173
- REST API: http://localhost:5000/api/releases
- Health: http://localhost:5000/api/health

### Temporary demo without MongoDB

```bash
npm ci
npm run demo
```

The demo uses sample data and an in-memory repository. All changes reset when stopped. For the actual MERN assessment, use MongoDB mode.

### Production build

```bash
npm run build
npm start
```

Express serves the built React UI from http://localhost:5000. This is intended for local assessment and a trusted environment, not an internet-facing production service.

## REST API

| Method | Path | Action |
|---|---|---|
| GET | /api/health | Check API/database mode |
| GET | /api/releases | List releases |
| POST | /api/releases | Create a release with default checks |
| GET | /api/releases/:id | Fetch a release |
| PUT | /api/releases/:id | Update release metadata |
| DELETE | /api/releases/:id | Delete a release |
| POST | /api/releases/:id/tasks | Add checklist item |
| PATCH | /api/releases/:id/tasks/:taskId | Set completed true or false |
| DELETE | /api/releases/:id/tasks/:taskId | Remove checklist item |

Example POST body:

```json
{
  "title": "Payment gateway v2",
  "service": "payments-api",
  "owner": "Naina Bairi",
  "environment": "Production",
  "priority": "High",
  "description": "Upgrade transaction processing.",
  "targetDate": "2026-12-28"
}
```

Example checklist update body: `{"completed": true}`. Create requests return 201, successful updates 200, and release deletion 204. Invalid IDs, malformed input, invalid enum values and incorrect date formats return 400; missing records return 404; version conflicts return 409; unexpected errors return a generic 500 response.

## Screenshots / demo

The screenshots below were captured from the actual application in its clearly labeled temporary demo mode. Sample release details are fictional. The persistent assessment workflow uses `npm run dev`.

![ShipSignal release board and blocker checklist](docs/dashboard.png)

![New release form](docs/new-release.png)

See the [mobile layout screenshot](docs/mobile.png) and [demonstration instructions](docs/DEMO.md) for a quick walkthrough.

## Tests

```bash
npm test
npm run build
```

Run the real MongoDB integration test against a local MongoDB instance:

```powershell
$env:MONGODB_TEST_URI = "mongodb://127.0.0.1:27017"
npm run test:integration -w server
```

The integration test creates and drops a uniquely named isolated test database, checking persistence across reconnects, checklist transitions and deletion. It does not use your application database.

Automated coverage includes readiness transitions, invalid input and dates, Mongoose schema validation, release CRUD, checklist addition/completion/deletion, missing-resource errors, search and filters. Latest assessment results: 13 backend tests, 6 frontend tests and 1 MongoDB integration test passed with zero failures; the Vite production build succeeded. See [verification notes](docs/VERIFICATION.md) for details. The GitHub Actions workflow is configured in the repository; no successful GitHub Actions run is claimed here.

## CodeZero development activities

The following CodeZero activities were performed for assessment updates and verification. This does not claim CodeZero developed the original application.

| Activity | CodeZero work | Independent verification | Outcome |
|---|---|---|---|
| 1. Duplicate checklist prevention | Added trimmed, case-insensitive duplicate-name detection returning HTTP 409 and an API test. | Independently reviewed the Git diff and ran `npm test` successfully. | Duplicate names are rejected. |
| 2. Backend edge-case testing | Added API tests for the 30-item limit, preventing deletion of the final checklist item, and malformed JSON. No service changes were needed. | Reviewed the changes and verified all 16 tests passed at that stage. | All three edge cases are covered. |
| 3. Frontend API error handling | Added response-shape validation and tests for invalid payloads, network failures, and preserving server error messages. | Independently verified the final tests. | 6 frontend tests passed and the Vite production build succeeded. |

## Known limitations

- Single shared workspace; no authentication, role-based access or multi-tenant users. Do not expose a writable instance to the public without access controls.
- Deployment readiness is manually reported by users; no direct CI/CD provider integration or actual deployment automation.
- Search/filter runs client-side on a modest release list; large-scale use would require server-side pagination and filters.
- No audit log, notifications or release history. Removing a checklist item changes the readiness criterion; a production system would require review/audit of such changes.
- The in-memory demo does not persist data and does not exercise MongoDB-specific behavior.

## Author

BAIRI NAINA — technical assessment project.
