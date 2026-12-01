# RoomFit

An app for students in Almaty: verified housing listings and roommate matching based on lifestyle compatibility, not a match percentage.

A user verifies their university email, answers a few questions about habits (budget, district, sleep schedule, guests, cleanliness, smoking, noise, pets) and gets a list of potential roommates with an explanation of where you align and where there might be conflicts. If both sides agree to meet, a chat opens with prompts on what to discuss before moving in. Separately, there's a feed of housing listings with a "verified" badge and the option to message the owner.

Matching is based only on lifestyle: nationality, religion and region are neither collected nor used.

## Architecture

Two separate apps in one repository:

- `backend/` — Spring Boot 3.5 (Java 21, Maven). Stores data, computes matches, issues a JWT after email verification. Runs on embedded H2 by default; switches to PostgreSQL via the `postgres` profile.
- `mobile/` — React Native on Expo (TypeScript), kk/ru/en languages. Talks to the backend over REST, hitting port 8080 directly.

Inside the backend, code is organized by domain: `auth` (email and verification code), `user` (profile and lifestyle), `match` (the matching engine and reasons for a match), `chat` (messaging after "Introduce us"), `listing` (housing listings), `safety` (reports and blocks), `files` (photo uploads).

The backend stores uploaded files in `uploads` — a named Docker volume when run via Docker.

In dev mode (`ROOMFIT_DEV_MODE=true`, on by default), the verification code isn't emailed — it's printed to the log and shown right in the app; demo students and demo listings are also created automatically, so you can see everything without a second real user.

## Running it

You need JDK 21 + Maven, or just IntelliJ IDEA (it will open `backend/pom.xml` with its bundled Maven), and Node.js 20+ for the mobile app. On the phone — the Expo Go app, or an emulator/simulator.

### Backend directly

```bash
cd backend
mvn spring-boot:run
```

Comes up on `http://localhost:8080`, data stored in an H2 file.

### Backend in Docker (with PostgreSQL)

```bash
cp .env.example .env   # fill in ROOMFIT_JWT_SECRET (32+ characters)
docker compose up --build
```

Two containers come up: `db` (PostgreSQL) and `backend`, which waits for the database to be ready. API is on `http://localhost:8080`.

If port 8080 seems to be taken, and the container was just rebuilt or restarted — run `docker compose down` first, then `docker compose up -d`: recreating the network resolves most of these cases.

### Mobile app

```bash
cd mobile
npm install
npx expo install --fix
npx expo start
```

Scan the QR code in Expo Go. The phone and computer need to be on the same Wi-Fi network — the app picks up the computer's IP from Metro automatically and talks to port 8080. If that doesn't work, set the address manually in `mobile/.env`:

```
EXPO_PUBLIC_API_URL=http://192.168.1.10:8080
```

### Backend environment variables

| Variable | Purpose |
|---|---|
| `ROOMFIT_DEV_MODE` | `false` — turn off demo mode (required for a real pilot) |
| `ROOMFIT_JWT_SECRET` | JWT signing key, at least 32 characters |
| `ROOMFIT_ADMIN_EMAILS` | emails that get access to listing moderation and reports |
| `ROOMFIT_MAIL_ENABLED` + `SPRING_MAIL_*` | send verification codes by email instead of dev mode |
| `SPRING_PROFILES_ACTIVE=postgres` + `DB_URL`, `DB_USER`, `DB_PASSWORD` | PostgreSQL instead of H2 |

## API

| Method | Path | |
|---|---|---|
| POST | `/api/auth/request-code` | `{email}` → code sent by email |
| POST | `/api/auth/verify` | `{email, code, consent}` → `{token, user}` |
| GET / PUT / DELETE | `/api/me` | profile, account deletion |
| PUT | `/api/me/lifestyle` | lifestyle answers |
| GET | `/api/matches` | matches with reasons / conflicts |
| POST | `/api/matches/{userId}/intro` · `/skip` · `/rating` | actions on a match |
| GET / POST | `/api/listings` | listing feed / create one |
| GET / PUT / DELETE | `/api/listings/{id}` | |
| POST | `/api/listings/{id}/contact` | open a chat with the owner |
| GET | `/api/conversations`, `/api/conversations/{id}` | |
| GET / POST | `/api/conversations/{id}/messages?afterId=` | messages |
| POST | `/api/reports`, `/api/blocks/{userId}` | reports and blocks |
| POST | `/api/files` | photo upload (multipart `file`) |
