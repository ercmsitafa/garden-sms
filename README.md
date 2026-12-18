# Garden SMS

A starter web interface for an SMS campaign management application.

## Current scope
- Responsive dashboard layout
- SMS campaign overview
- Contact list sample data
- Message composer with character counter and recipient estimate

## Important
This is an initial frontend scaffold. It does **not** send SMS yet. A real SMS gateway, backend API, database, authentication, and delivery-status handling must be configured before production use.

## Run locally
This is a static frontend. Open `index.html` in a browser, or serve the repository with a static development server.

## Next development steps
1. Choose and configure an SMS provider.
2. Build a backend API and database.
3. Add secure authentication and role-based access.
4. Connect contacts, campaigns, and delivery reports to persistent storage.
5. Add automated tests and deployment configuration.


## Backend API (new)
The initial backend is in [backend/](backend/). It includes an Express API, MySQL schema, contact endpoints, message history, and an IntouchSMS HTTP API adapter.

See [backend/README.md](backend/README.md) for setup instructions. Copy `backend/.env.example` to `backend/.env`, configure your own database and IntouchSMS credentials, and run the SQL schema before starting the API.

**Live SMS sending is not configured by this commit.** You must supply valid IntouchSMS account credentials and an approved sender ID. Authentication and authorization are still pending, so do not expose the API publicly yet.
