# Aakaar

A local podcast recording platform for creators paired with an in-browser lightweight video editor. **Aakaar** is an all-in-one studio to host, record, edit, and export high-quality content—without ever leaving your browser.

---

## ✨ Features

- 🎙️ **Local Studio Recording**: Record high-fidelity, multitrack audio & video locally on each participant's device to avoid internet dropouts and compression artifacts.
- ✂️ **In-Browser Video Editor**: Built-in lightweight editor to trim, slice, and assemble recorded tracks right inside the browser.
- 🌐 **All-in-One Workflow**: Host video meetings, record episodes, edit footage, and export finished files in a unified web experience.
- ⚡ **Modern Monorepo Architecture**: Powered by Turborepo, Next.js, LiveKit, tRPC, and Bun/Node.

---

## 📁 Repository Structure

```tree
├── apps/
│   ├── web/           # Next.js frontend (Studio UI, PreJoin lobby, Video Editor)
│   └── video-worker/  # Joins recorded chunks into one video (RabbitMQ + ffmpeg)
├── packages/
│   ├── api/           # Shared tRPC routers and API contracts
│   ├── ui/            # Shared React UI components
│   ├── lib/           # Shared utilities and helpers
│   ├── typescript-config/ # Shared TypeScript configs
│   └── eslint-config/     # Shared ESLint rules
```

---

## 🚀 Getting Started

### Prerequisites

- [Bun](https://bun.sh/) (v1.3+ recommended) or [Node.js](https://nodejs.org/) (v18+)
- LiveKit Server credentials (`LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`)

### 1. Installation

```bash
bun install
```

### 2. Configure Environment Variables

Create a `.env` file in the root / relevant apps with your LiveKit credentials:

```env
LIVEKIT_URL=wss://your-livekit-url.livekit.cloud
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret
NEXT_PUBLIC_LIVEKIT_URL=wss://your-livekit-url.livekit.cloud
```

### 3. Run Development Server

```bash
bun dev
```

This starts the **Web App** at [http://localhost:3000](http://localhost:3000).

### 4. Run the Video Worker

Needs [ffmpeg](https://ffmpeg.org/) on your `PATH` and a RabbitMQ server:

- **Hosted:** create a free *RabbitMQ* instance (Little Lemur) on [CloudAMQP](https://www.cloudamqp.com/plans/) and copy its AMQP URL. Don't pick LavinMQ, which is a different broker.
- **Or on Windows:** run `choco install rabbitmq` in an administrator terminal. It runs as a service at `amqp://guest:guest@localhost:5672`.

Copy `apps/video-worker/.env.example` to `apps/video-worker/.env` and fill it in. Add the same `RABBITMQ_URL` to `apps/web/.env`, then:

```bash
bun run worker
```

See [apps/video-worker/README.md](apps/video-worker/README.md) for how it works and how to deploy it.
