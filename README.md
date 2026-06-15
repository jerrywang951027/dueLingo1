# duoLingue

duoLingue is a lighthearted full-stack language learning starter app focused first on Spanish, with English or Mandarin as the learner's support language.

## Stack

- Backend: Node.js, Express, TypeScript
- Frontend: Next.js, TypeScript, React

## Features Included

- Email subscription and onboarding-token flow with real SMTP delivery
- Prisma-backed user, token, and attempt persistence
- Secure onboarding tokens stored as hashes
- Password setup with bcrypt hashing
- Basic API hardening with Helmet, CORS, rate limiting, request validation, and centralized error handling
- Spanish-first course catalog with 10 proficiency levels
- Customizable chapter count per level
- Lesson content with alphabet, word, phrase, and paragraph learning items
- Browser speech synthesis for selectable male/female-style voices
- Retakable lesson quizzes scored 0-100
- Level exams with a 75/100 passing threshold
- Exam retake mode for exact same questions or dynamically created questions
- Course dashboard with attempts, lesson scores, exam status, and progress summaries

## Configure Email

Copy `backend/.env.example` to `backend/.env` and set:

```bash
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
MAIL_FROM="duoLingue <your-sender@example.com>"
```

Without these values, registration intentionally returns an email configuration error instead of pretending an email was sent.

## Run Locally

```bash
npm install
npm run db:generate --workspace backend
npm run db:init --workspace backend
npm run dev
```

Backend: `http://localhost:4000`

Frontend: `http://localhost:3000`

## Notes

`backend/prisma/schema.prisma` is the data contract. The local SQLite database can be initialized with `npm run db:init --workspace backend`. Prisma's `db:push` script is also present for environments where the Prisma schema engine works normally.

For production, set `DATABASE_URL` to the deployed database, run migrations through your deployment process, and provide SMTP credentials from a real sender such as Amazon SES, SendGrid, Postmark, Mailgun, or your company SMTP provider.
