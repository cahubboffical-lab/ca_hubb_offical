CA HUBB V56 - service layout + first-time fuel prices setup

WHAT CHANGED
- app/globals.css: adds desktop two-column positioning so ticks and buttons occupy
  the empty LEFT space under the intro, alongside the service image. On mobile,
  the content stacks without overlap. Affects the shared seven-service detail layout.
- scripts/fuel-setup.ps1: creates missing fuel env configuration with cryptographically
  random admin/cron secrets; preserves all other existing settings.
- scripts/fuel-seed.ps1: triggers the existing server-side Petrol/Diesel update safely.
- The existing V55 SQLite store, server-only AutoOnes API refresh, /api/fuel,
  /api/fuel/refresh, /api/fuel/manual, and /fuel-admin stay unchanged.

WHY FUEL SAID 'NOT YET UPDATED'
The V55 database starts empty. A successful API connection alone does not save prices.
First, run the server-side refresh once. High Octane, LPG, Kerosene need actual
admin-supplied prices; no arbitrary placeholder rates should be used.

ONE-TIME STEPS (Windows PowerShell)
1. Extract this ZIP to a NEW directory; do not overwrite your original website.
2. Copy your existing original project's .env into the new project root.
3. Run: powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\fuel-setup.ps1
4. Stop previous V56 dev server, then start V56: npm.cmd run dev -- -p 3002
5. IN A SECOND PowerShell window, in the SAME project directory, run:
   powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\fuel-seed.ps1
6. Check http://localhost:3002/api/fuel, then reload http://localhost:3002.
7. Open http://localhost:3002/fuel-admin for actual manual prices of three other fuels.
   To access the admin secret locally, open .env privately. Do not share the secret.
8. For ongoing updates, configure Windows Task Scheduler to run:
   powershell.exe -NoProfile -File "<project-folder>\scripts\fuel-task.ps1"
   every 6 hours. Requires your computer and local Next.js server to stay running.

CONSTRAINTS
- If Node.js built-in SQLite cannot initialize, check Node >=22.13 and writable DB path.
- The website's existing .env is not in this ZIP and must be restored locally.
- If using a real hosting server, the scheduled task and database must run on persistent
  always-on server infrastructure; localhost is for local testing only.
- Never run npm audit fix --force without a separate compatibility review.
- Nothing else in the website source was modified compared with V55.
