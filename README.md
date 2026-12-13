# Aakaar

A podcast recording studio that runs in the browser. Invite guests with a link, record everyone's camera and microphone on their own device, and get a separate video file for each person.

## What works today

- **Live rooms:** video calls for hosts and guests, powered by LiveKit.
- **Local recording:** each person's camera and microphone are recorded in their own browser, so call quality doesn't affect the recording. It uploads in 10-second chunks while you record.
- **Processing:** a background worker joins the chunks into one video per person, without re-encoding.
- **Recordings page:** everyone in a project can watch and download its recordings.
- **Access control:** sign in with Google. Only a project's members, or people with its invite link, can open it.

**In progress:** the video editor and its export are a preview with demo data. They don't edit or export your recordings yet.

## How a recording is processed

```
browser ──► chunks ──► Cloudflare R2
   │
   └─ recording ends ──► web app ──► Postgres (saves the job)
                                └──► RabbitMQ ──► video worker ──► finished video in R2
```

If RabbitMQ is down, the job is still in Postgres and the worker picks it up later. The [video worker README](apps/video-worker/README.md) covers retries, crashes and deployment.

## Project structure

```
├── apps/
│   ├── web/                # Next.js app: pages, studio, editor, tRPC API
│   └── video-worker/       # Joins recorded chunks into one video (RabbitMQ + ffmpeg)
└── packages/
    ├── database/           # Drizzle schema and Postgres client
    ├── lib/                # Shared errors, helpers and queue names
    ├── ui/                 # Shared React components
    ├── eslint-config/      # Shared ESLint rules
    └── typescript-config/  # Shared TypeScript settings
```

## Getting started

You need:

- [Bun](https://bun.sh/) 1.3.14 or newer
- [ffmpeg](https://ffmpeg.org/) on your `PATH`, for the video worker
- A [Neon](https://neon.com/) Postgres database
- A [LiveKit](https://livekit.io/) project
- A [Cloudflare R2](https://developers.cloudflare.com/r2/) bucket named `aakaar`, with a CORS rule that allows `PUT` from your site's address
- A Google OAuth client with the redirect URL `http://localhost:3000/api/auth/callback/google`
- A RabbitMQ server, either:
  - **Hosted:** the free *RabbitMQ* plan (Little Lemur) on [CloudAMQP](https://www.cloudamqp.com/plans/). Don't pick LavinMQ, which is a different broker.
  - **On Windows:** run `choco install rabbitmq` in an administrator terminal. Its address is `amqp://guest:guest@localhost:5672`.

### 1. Install

```bash
bun install
```

### 2. Add your settings

There are three `.env` files. Git ignores them, so your secrets stay on your machine.

**`apps/web/.env`**

```env
DATABASE_URL=postgresql://...

LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=
LIVEKIT_API_SECRET=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# At least 32 random characters. Changing it breaks existing invite links.
AUTH_SECRET=

# Cloudflare R2
S3_API=https://your-account-id.r2.cloudflarestorage.com
ACCESS_KEY_ID=
SECRET_ACCESS_KEY=

# Without this, recordings wait up to 30 minutes to be processed.
RABBITMQ_URL=amqps://...
```

**`apps/video-worker/.env`**

Copy [`.env.example`](apps/video-worker/.env.example) and use the same values as above for `DATABASE_URL`, `S3_API`, `ACCESS_KEY_ID`, `SECRET_ACCESS_KEY` and `RABBITMQ_URL`.

**`packages/database/.env`**

```env
DATABASE_URL=postgresql://...
```

### 3. Create the database tables

```bash
cd packages/database
bunx drizzle-kit push
```

Run this again whenever `schema.ts` changes.

### 4. Start everything

Run these from the project root, each in its own terminal:

```bash
bun dev          # web app on http://localhost:3000
bun run worker   # video worker
```

The worker is ready when it prints `[consumer] waiting for jobs`.

## Other commands

| Command | What it does |
|---|---|
| `bun run build` | Builds the web app for production |
| `bun run lint` | Checks code style |
| `bun run check-types` | Checks TypeScript types |
| `bun run format` | Formats the code with Prettier |
