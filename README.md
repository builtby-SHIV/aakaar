# Aakaar

Aakaar is a podcast studio that runs in your browser. You start a room, send your guests a link, and talk. Everyone gets recorded separately, and nobody installs anything.

## Why record in the browser?

On a normal video call, you see your guest through the internet. If their connection is bad, the picture goes blurry, and a recording of the call is blurry too.

Aakaar records each person **on their own computer**, straight from their camera and microphone. The call can stutter, but the recording doesn't. You end up with one clean video per person.

## What happens to a recording

1. **You press record.** Your browser starts saving your camera and microphone.
2. **Every 10 seconds it uploads a piece.** If your computer crashes after an hour, the pieces already uploaded are safe.
3. **You press stop.** The web app notes in the database that this recording is ready, then tells the video worker.
4. **The video worker joins the pieces** into one video. It is a separate program, so the website stays fast while it works.
5. **The video appears on the Recordings page**, where everyone in the project can watch or download it.

If something breaks along the way, the worker tries again. The [video worker README](apps/video-worker/README.md) explains how.

## What works and what doesn't yet

| Feature | Status |
|---|---|
| Video calls with guests | Works |
| A separate recording for each person | Works |
| Watching and downloading recordings | Works |
| Google sign-in and invite links | Works |
| Video editor | Preview with demo data |
| Exporting an edited video | Preview, doesn't create a file yet |

## What it's built with

| Job | Tool |
|---|---|
| Website | Next.js, React, Tailwind CSS |
| Website talking to its server | tRPC |
| Video calls | LiveKit |
| Database | Postgres on Neon, through Drizzle |
| Storing video files | Cloudflare R2 |
| Handing work to the video worker | RabbitMQ |
| Joining video pieces | ffmpeg |
| Running the code | Bun and Turborepo |

## Where things are

```
apps/web            The website and its server code
apps/video-worker   Joins the pieces of each recording
packages/database   The database tables
packages/lib        Code shared by the website and the worker
packages/ui         Shared buttons and cards
packages/*-config   Shared code style and TypeScript settings
```

## Run it on your computer

### 1. Get the tools and accounts

Install [Bun](https://bun.sh/) 1.3.14 or newer, and [ffmpeg](https://ffmpeg.org/). Then create:

- A [Neon](https://neon.com/) database.
- A [LiveKit](https://livekit.io/) project.
- A [Cloudflare R2](https://developers.cloudflare.com/r2/) bucket named `aakaar`. In its CORS settings, allow `PUT` from `http://localhost:3000`, or uploads will fail.
- A Google OAuth client with the redirect URL `http://localhost:3000/api/auth/callback/google`.
- A RabbitMQ server. [CloudAMQP](https://www.cloudamqp.com/plans/) has a free *RabbitMQ* plan called Little Lemur. Don't pick LavinMQ, which is a different product.

### 2. Install the project

```bash
bun install
```

### 3. Fill in your settings

Settings live in three `.env` files. Git ignores them, so your passwords are never uploaded.

**`apps/web/.env`**

```env
DATABASE_URL=postgresql://...

LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=
LIVEKIT_API_SECRET=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Any 32 or more random characters. Changing it breaks old invite links.
AUTH_SECRET=

S3_API=https://your-account-id.r2.cloudflarestorage.com
ACCESS_KEY_ID=
SECRET_ACCESS_KEY=

RABBITMQ_URL=amqps://...
```

**`apps/video-worker/.env`** needs five of the same values: `DATABASE_URL`, `S3_API`, `ACCESS_KEY_ID`, `SECRET_ACCESS_KEY` and `RABBITMQ_URL`. You can start from [`.env.example`](apps/video-worker/.env.example).

**`packages/database/.env`** needs only `DATABASE_URL`.

### 4. Create the database tables

```bash
cd packages/database
bunx drizzle-kit push
```

### 5. Start it

Open two terminals in the project's main folder.

```bash
bun dev
```

```bash
bun run worker
```

The website is at [http://localhost:3000](http://localhost:3000). The worker is ready when it prints `[consumer] waiting for jobs`.

## If something goes wrong

| Problem | Check this |
|---|---|
| The worker stops as soon as it starts | A setting is missing from `apps/video-worker/.env`. The error names it. |
| Recordings don't upload | The CORS settings of your R2 bucket |
| A recording says "Waiting to process" | That the worker is running, and that `apps/web/.env` has `RABBITMQ_URL` |
| A recording says "Parts are missing" | Some pieces never finished uploading |
| A guest can't join | They need the link from "Invite Guest", not the page's address |

## Checking your changes

```bash
bun run check-types
bun run lint
bun run build
```
