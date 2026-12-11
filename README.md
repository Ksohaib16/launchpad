# LaunchPad

LaunchPad lets an organization sign up, create events, build a landing page for each event by drag and drop, collect free registrations and manage participants from a dashboard.

- Live app: https://launchpad-eight-lemon.vercel.app
- API: https://launchpad-api-9dbf2b.azurewebsites.net

## Test account

| Role         | Email  | Password |
| ------------ | ------ | -------- |
| Organization | `TODO` | `TODO`   |

There is no admin account. The admin panel is not built (see [Skipped](#skipped)).

## Tech stack

| Part          | Choice                                                                           | Why                                                                                                                                                                        |
| ------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend      | Next.js 16, React 19, TypeScript                                                 | File-based routing, and Vercel deploys it with no setup.                                                                                                                   |
| UI            | Tailwind CSS 4, shadcn/ui                                                        | Accessible components I can edit, so the app looks consistent without a heavy UI kit.                                                                                      |
| Data fetching | TanStack Query, axios                                                            | Caching, loading and error states, and refreshing lists after a change.                                                                                                    |
| Forms         | React Hook Form, Zod                                                             | The same Zod rules check forms on the client and requests on the server.                                                                                                   |
| Page builder  | Puck                                                                             | A drag-and-drop editor that saves pages as JSON and renders them with my own React blocks.                                                                                 |
| Backend       | NestJS 12, TypeScript                                                            | Modules, dependency injection and guards keep the API organized. Nest's first-party packages cover sessions, CSRF, file storage, mail and rate limiting.                   |
| Database      | PostgreSQL with Prisma                                                           | Events, tickets and registrations are relational, and I need transactions and row locks so two people can't take the last seat. Prisma gives typed queries and migrations. |
| Email         | Nodemailer through `@nestjs/mail`, Brevo SMTP                                    | Brevo's free plan sends real email. Without SMTP settings, emails print to the backend log.                                                                                |
| File storage  | Local disk through `@nestjs/storage`                                             | Simple and free. On Azure the files sit on the app's persistent `/home` disk.                                                                                              |
| Hosting       | Vercel (frontend), Azure App Service and Azure Database for PostgreSQL (backend) | Free tiers. GitHub Actions builds the backend and deploys it on every push.                                                                                                |

The browser only talks to the Vercel domain. Next.js forwards `/api/*` to the backend, so the session cookie stays on one domain and the app needs no CORS setup.

## Run it locally

You need Node.js 24 and Docker.

```bash
# 1. Start Postgres
docker compose up -d

# 2. Backend (http://localhost:4000)
cd backend
cp .env.example .env
npm install
npx prisma migrate deploy
npm run start:dev

# 3. Frontend (http://localhost:3000), in a second terminal
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:3000 and sign up. Without `SMTP_URL` in `backend/.env`, confirmation and reset emails print to the backend log.

### Environment variables

`backend/.env.example`:

| Name           | Purpose                                                         |
| -------------- | --------------------------------------------------------------- |
| `PORT`         | API port (4000)                                                 |
| `DATABASE_URL` | Postgres connection string                                      |
| `APP_URL`      | Frontend address, used in email links, QR codes and image links |
| `SMTP_URL`     | Optional SMTP server for real email                             |
| `MAIL_FROM`    | Sender name and address                                         |
| `TIME_ZONE`    | Time zone for event times in emails (default `Asia/Kolkata`)    |
| `STORAGE_ROOT` | Folder for uploaded images                                      |

`frontend/.env.example`:

| Name      | Purpose                                   |
| --------- | ----------------------------------------- |
| `API_URL` | Backend address that `/api/*` forwards to |

## Database schema

```mermaid
erDiagram
    User ||--o{ Session : "logs in with"
    User ||--o{ EmailToken : "resets password with"
    User ||--o{ Event : owns
    Event ||--o{ TicketCategory : has
    Event ||--o{ LandingPage : has
    Event |o--o| LandingPage : "shows (currentPageId)"
    Event ||--o{ Registration : receives
    TicketCategory ||--o{ Registration : "booked as"

    User {
        uuid id
        string name
        string slug
        string email
        string phone
        string passwordHash
        string logoKey
        string description
    }
    Event {
        uuid id
        uuid userId
        string name
        string slug
        enum category
        enum mode
        enum status
        datetime startsAt
        datetime endsAt
        int capacity
        datetime registrationOpensAt
        datetime registrationClosesAt
        bool registrationClosed
        json formFields
        uuid currentPageId
    }
    TicketCategory {
        uuid id
        uuid eventId
        string name
        int seats
        int taken
        int position
    }
    LandingPage {
        uuid id
        uuid eventId
        string name
        json content
    }
    Registration {
        uuid id
        string code
        uuid eventId
        uuid ticketId
        string name
        string email
        string phone
        json answers
        json questions
        datetime checkedInAt
    }
```

Design notes:

- An organization is one `User` row. Its `slug` forms the first part of public links.
- Every event query filters by the session's user id, so one organization can't read or change another's data. Requests for another organization's records return 404.
- `formFields` and `LandingPage.content` are JSON because each event defines its own shape. Zod validates both on the server before saving.
- A registration stores a copy of the form questions, so editing the form later doesn't change what old answers mean.
- `TicketCategory.taken` counts booked seats. Registering locks the event row inside a transaction, so two people can't book the last seat at the same moment.
- `@@unique([eventId, email])` allows one registration per email per event.

## Features

### Done

- **Sign-up and login:** organization name, email, phone, password, logo and description. Each organization sees only its own events and registrations, and the server enforces it.
- **Dashboard:** total, active and registration counts, upcoming and past events, recent registrations, and a create-event shortcut.
- **Event creation:** a step-by-step form with every listed field, banner, logo and up to 5 gallery images.
- **Landing page builder:** drag-and-drop blocks (headings, text, buttons, images, sections, grids, event details, contact, gallery), 3 templates plus "create your own", colours and fonts, and a preview before publishing.
- **Registration form builder:** all listed field types, required or optional, options for choice fields, email and phone checks, and min/max rules. The form appears on the public page.
- **Tickets and capacity:** several ticket categories, seats per category, an event-wide limit, open and close dates, seats left on the public page, and automatic closing when full or past the close date.
- **Publishing:** readable links like `/event/<organization>/<event>`. Organizers can publish, unpublish and close registrations.
- **Registration:** saves every answer, gives a short ID like `K7QM-29XD`, shows a confirmation page and sends a confirmation email.
- **Event dashboard:** totals, per-ticket counts and seats left, a registrations-over-time chart, participant search, filters by ticket, check-in and date, details for each person, and CSV export.
- **Event actions:** edit details, page, form and tickets, close registrations, publish or unpublish, cancel (emails everyone) or delete (only without registrations).
- **UI:** works on phones, tablets and desktops, validates on client and server, and shows loading, empty and error states.

### Bonus done

- Drag-and-drop page builder
- 3 page templates
- Several event images
- QR ticket on the confirmation page and in the email
- Check-in at the door by scanning the QR code
- Registrations-over-time chart
- Min/max length and number range rules on form fields

### Added beyond the brief

- Sessions stored in Postgres, with a random id in a `__Host-` cookie. Logout ends the session at once.
- CSRF protection on every request that changes data.
- Every route needs a login unless marked `@Public()`.
- Rate limit of 10 requests a minute per visitor on login, sign-up, forgot password and public registration.
- Forgot and reset password by email.
- Several landing pages per event, with one marked live. The live page of a published event is locked.
- Cancelling an event emails everyone registered.
- CSV export guards against spreadsheet formulas in answers.
- Dark mode.
- Automatic backend deploys through GitHub Actions.

### Skipped

- **Admin panel (bonus):** I ran out of time. I chose to finish and test the core modules instead of adding a half-done admin area. My plan: an `isAdmin` flag on the user, an admin-only guard, API routes to list organizations and events with platform totals, a `disabled` flag that blocks an organization's login and hides its events, and a `TAKEN_DOWN` event status that public pages treat as not found.
- **Promotional video link (bonus).**
- **File upload field in the registration form (bonus).**

## Known issues

- The backend runs on Azure's free plan. It sleeps when idle, so the first request after a while can take up to a minute.
- Uploaded images live on the App Service disk. They survive redeploys, but a larger setup would use object storage like S3.
- The page editor needs a tablet or computer. On phones it asks for a bigger screen.
- Someone calling the API directly, without going through the frontend, can fake the forwarded IP header and get around the rate limit. A CAPTCHA would close this.

## Decisions I made

- One account is one organization. There are no team members or roles.
- All tickets are free, so there is no payment step.
- If an event has no registration close date, registration closes when the event starts. Without an open date, it opens when the event is published.
- One email can register once per event.
- Published events are locked. To edit one, the organizer unpublishes it first.
- Event times in emails use one time zone (`TIME_ZONE`, India by default).
- Cancelled events keep their public page, which shows that the event was cancelled.
- Uploaded images are public, so the landing page can show them.
