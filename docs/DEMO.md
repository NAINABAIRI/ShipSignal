# Demo script

For assessment, use persistent MongoDB mode. The demo mode is convenient for inspecting sample data without setup.

1. Launch MongoDB and run `npm run seed` and `npm run dev`.
2. Open http://localhost:5173. Show dashboard totals and the filtered release board.
3. Click **New release**, name it "Payment API 2.1", enter the service and owner, choose Production and High priority. Save.
4. Open the release details. The 0% status is Blocked because required checks are incomplete.
5. Complete all four required checks. With monitoring remaining, status changes to In progress (80%).
6. Complete monitoring. The status becomes Ready (100%).
7. Add a new blocking item "Canary verification". The status becomes Blocked again; complete it to return to Ready.
8. Edit release metadata, search by its service, and filter by Ready.
9. Refresh the browser; the release and checklist must still exist (MongoDB mode).
10. Delete the demo release and show it no longer appears.

For a 60–90 second screen recording, narrate steps 2–7 and show the refresh behavior. Do not present temporary demo data as MongoDB persistence.

A short explanation: "The frontend never decides the status itself. It requests JSON from Express, where the service validates the input and derives readiness from the persisted checklist. The response updates the React state."
