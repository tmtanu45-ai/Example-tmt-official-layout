# TMT Esports Frontend

A dependency-free, mobile-first frontend implementing the requested TMT Esports pages with a dark glassmorphism/neon competitive-gaming aesthetic.

## Routes
Public:
- /
- /matches
- /matches/:id
- /login
- /register
- /forgot-password
- /dashboard
- /my-matches
- /profile
- /matches/:id/room

Admin:
- /admin
- /admin/matches
- /admin/matches/create
- /admin/users
- /admin/audit-logs

## Included UX
- Responsive mobile/desktop layouts
- Match cards, status badges, countdown presentation
- Registration and check-in state
- Secure room credential panel
- Admin dashboard and management tables
- Toast notifications
- Loading/empty/error-ready states
- Accessible labels and keyboard-friendly controls
- No frontend framework or heavy UI library
- LocalStorage demo state for registration/profile

## Run
Because this is a static frontend, serve the folder with any web server.

For Apache/Serv00, `.htaccess` is included to route clean URLs to `index.html`.

For production:
1. Replace the demo LocalStorage auth with your Supabase authentication.
2. Fetch matches/users/admin data from your backend/API.
3. Protect `/admin/*` server-side with role checks; hiding a route in frontend is NOT security.
4. Never send or expose room passwords until server-side check-in authorization succeeds.
5. Add server-side validation for UID, mobile, email, match capacity and registration state.
6. Replace demo charts with real API data when the backend is ready.

## Match Registration & Team Assembly
- `/matches/:id/register` provides a guided registration flow.
- Solo matches register one player.
- Duo matches assemble 2-player rosters.
- Squad matches assemble 4-player rosters.
- Captain/player identity is prefilled from the local demo profile.
- Teammates can be added using nickname or Game UID in the frontend prototype.
- Team names can be set before confirmation.
- Registration confirmation requires both roster and rules/terms checks.
- Saved teams appear at `/teams`.
- Production use should replace the LocalStorage demo with Supabase tables, invitations, membership acceptance, roster locking, duplicate checks, and server-side authorization.


## Team discovery search
The Teams page now supports searching teams by team name, tag, captain, in-game name, Game UID, and mode. The global header search also returns team results.
# Example-tmt-official-layout
# Example-tmt-official-layout
