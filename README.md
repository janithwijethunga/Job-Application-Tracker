# Jobright

![CI](https://github.com/janithwijethunga/Job-Application-Tracker/actions/workflows/ci.yml/badge.svg)

A Kanban board for tracking job applications, from wish list to offer.

**[Live demo](https://jobright.janithwijethunga.me)**

![The dashboard with sample jobs in five stages](public/hero-images/preview-board.webp)

## Features

- Add, edit, delete, and drag jobs between five stages, with mouse, touch, or keyboard
- Moves show at once, and go back if saving fails
- Counts of saved jobs, interviews, and offers
- Email and password accounts with password reset
- Private CV storage with short-lived download links

## Tech stack

Next.js (App Router), React, TypeScript, Tailwind CSS, Base UI, dnd-kit, Better Auth, Cloud Firestore, Cloudinary, Vitest, Docker, and GitHub Actions. Hosted on Vercel.

## How it works

- **Data access:** the browser never talks to Firestore. Server Actions check the session, and `lib/data/` checks that the user owns the job.
- **Ordering:** moving a card renumbers its new column in one Firestore transaction.
- **Uploads:** the server signs an upload and the browser sends the file straight to Cloudinary, which avoids the Server Action body limit. The server then checks the stored file before saving it.

## Run it locally

You need Node.js 24.12 or later, a Firebase project with Firestore, a Cloudinary account, and a Resend account.

1. Run `npm install`.
2. Create a `.env` file:

   ```dotenv
   FIREBASE_PROJECT_ID=
   FIREBASE_CLIENT_EMAIL=
   FIREBASE_PRIVATE_KEY=
   BETTER_AUTH_SECRET=
   BETTER_AUTH_URL=http://localhost:3000
   CLOUDINARY_CLOUD_NAME=
   CLOUDINARY_API_KEY=
   CLOUDINARY_API_SECRET=
   RESEND_API_KEY=
   EMAIL_FROM=
   ```

3. Run `firebase deploy --only firestore:rules --project <project-id>`.
4. Run `npm run dev`.

### With Docker

You need [Docker Desktop](https://www.docker.com/products/docker-desktop/) and the same accounts, but not Node.js. Clone the repository, create the `.env` file above, then run:

```bash
docker compose up --build
```

Open http://localhost:3000. To stop the app, press Ctrl + C and run `docker compose down`. The image does not contain your `.env` file: Docker Compose passes the values in when the app starts.

### Sample jobs and commands

To add sample jobs, set `SEED_USER_ID` to your user ID and run `npm run seed:jobs`. This replaces that user's existing jobs.

| Command | What it does |
|---|---|
| `npm test` | Runs the tests |
| `npm run lint` | Checks the code style |
| `npm run build` | Builds for production |

## Credits

Started from [PedroTech's Next.js course](https://youtu.be/vCIsrOGNhas). I then moved it from MongoDB to Firestore, redesigned the interface, and added profiles, private CV uploads, password reset, tests, CI, and a Docker setup.

Photos are from [Unsplash](https://unsplash.com/license), by Mikey Harris, Nick Morrison, and Dagny Reese.

Built by [Janith Wijethunga](https://janithwijethunga.me).
