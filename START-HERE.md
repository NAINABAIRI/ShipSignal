# Start here — assessment submission

## 1. Run the project on Windows
Extract the ZIP. Open the ShipSignal folder in VS Code and start PowerShell at the project root.

```powershell
npm ci
Copy-Item server/.env.example server/.env
npm run seed
npm run dev
```

MongoDB must already be running on localhost:27017. If MongoDB was installed as a Windows service, check it with `Get-Service MongoDB` and start it if necessary (administrator permissions may be required). If you use another URI, edit server/.env. Open http://localhost:5173.

Without MongoDB, you can preview temporarily with `npm run demo`. This is not persistent mode and should not be presented as the MERN integration.

## 2. Verify
Open a second terminal, run:

```powershell
npm test
npm run build
$env:MONGODB_TEST_URI = "mongodb://127.0.0.1:27017"
npm run test:integration -w server
```

See docs/DEMO.md for the 60–90 second demo flow. Capture a short demonstration in MongoDB mode if you want stronger evidence.

## 3. Mandatory Code0
Follow docs/CODE0-ACTIVITIES.md. Use the extension yourself in VS Code; replace the pending entries in README with 3–5 actual activities and evidence. This mandatory step cannot be completed for you using an extension on your local VS Code.

## 4. Public GitHub repository
Create an **empty public repository** named ShipSignal on your GitHub account. Do not initialize its README or license.

Then in the root of the extracted project, run:

```powershell
git init
git add .
git commit -m "Build ShipSignal release readiness tracker"
git branch -M main
git remote add origin https://github.com/NAINABAIRI/ShipSignal.git
git push -u origin main
```

If you choose a different repository name, change the remote URL. Sign in to GitHub when prompted. Check the repository, README, screenshots and CI results. Ensure real environment files were not committed. Make further commits for any changes you made with Code0 (use meaningful messages; do not fabricate commits).

## 5. Submit before 28 December 2026

After completing Code0 and validating MongoDB mode, reply to the hiring email with your actual public repository URL. Add a demo recording link only if you created one. Suggested reply:

Dear Arushi Sharma and Hiring Team,

Thank you for extending the technical assessment deadline.

I have completed the MERN technical assessment. My project, ShipSignal, is a release-readiness tracker designed to help engineering teams manage pre-deployment checks, identify blockers and track release status.

GitHub repository: [insert verified public repository link]

The README includes the project architecture, setup instructions, testing, demonstration and my Code0 development activities.

Thank you for the opportunity. I look forward to your feedback.

Best regards,
BAIRI NAINA

## 6. Prepare for the interview
Review docs/INTERVIEW.md and the source files named there. Be ready to independently explain and demonstrate the implementation. Do not claim work or tool activity you did not actually complete.
