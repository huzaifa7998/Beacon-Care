# Beacon Care v2 (React + Tailwind + Node + MySQL)

## Run (the React app is already built into /public)
1. Run BEACON_CARE.sql in MySQL Workbench.
2. In this folder (PowerShell):
   npm.cmd install --omit=dev
   $env:DB_PASSWORD="your_mysql_password"
   node server.js
3. Open http://localhost:3000

Optional env vars: DB_HOST, DB_USER, DB_NAME, PORT.

## Logins
- Admin: admin / admin123
- Clinic staff: hope_staff / staff123, serenity_staff / staff123
- Patients: register on the site (phone + date of birth are the login).

## Editing the frontend (optional)
npm.cmd install, then npm.cmd run build (writes to /public).
Source is in /src: services/api.js (all API calls), components/, pages/, auth.jsx.

## Schema adaptivity
server.js reads information_schema every 30s and resolves names ignoring case/underscores
(helprequest = help_request = HelpRequest). Staff/admin data screens build their columns from the live schema.
