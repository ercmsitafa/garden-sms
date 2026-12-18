# Garden SMS Backend

Node.js 20+, Express 4 and MySQL 8 backend with an IntouchSMS HTTP API adapter.

## Features in this stage
- MySQL connection pool.
- Health endpoint that checks database connectivity.
- Contact list/create/delete endpoints.
- SMS send endpoint using IntouchSMS HTTP API.
- Message history and provider delivery-status lookup.
- Basic security headers, CORS allow-list, JSON size limit and API rate limit.
- Parameterized SQL queries and environment-based secrets.

## Setup
1. Install Node.js 20+ and MySQL.
2. Create the database and tables by running `database/schema.sql` in MySQL.
3. Copy `.env.example` to `.env` and fill in database settings.
4. Add your IntouchSMS username and password to the private `.env` file.
5. From the `backend` folder run:

```bash
npm install
npm run check
npm run dev
```

API base URL: `http://localhost:5000/api`

## Endpoints
- `GET /api/health` — API and database health.
- `GET /api/contacts` — list contacts.
- `POST /api/contacts` — create contact; JSON: `{ "name": "Amina", "phone": "+2507XXXXXXXX", "group_name": "Customers" }`.
- `DELETE /api/contacts/:id` — delete contact.
- `GET /api/messages` — list recent messages.
- `POST /api/messages/send` — send one SMS; JSON: `{ "recipient": "+2507XXXXXXXX", "message": "Hello", "sender": "GARDENSMS" }`.
- `GET /api/messages/:id/status` — query delivery status for a message with a provider message ID.

## IntouchSMS integration
The adapter uses the documented HTTP endpoints:
- Send: `https://www.intouchsms.co.rw/api/sendsms/.json`
- Status: `https://www.intouchsms.co.rw/api/getsmsstatus/.json`

It sends form-encoded parameters with HTTP Basic authentication. Confirm your account credentials, sender ID approval, phone-number format, and account balance with IntouchSMS before live use. A successful API submission is not proof of delivery; query the status endpoint for the provider's delivery state.

## Important production gaps
This is an initial API foundation, not a production-ready multi-user system. Authentication/authorization, audit logging, consent and opt-out management, campaign scheduling/worker queues, webhook signature verification, automated tests, and deployment hardening are still required. Do not expose these endpoints publicly until authentication and authorization are implemented. Never commit `.env` or real API credentials.
