# video-worker

Joins the chunks of a finished recording into one video, without re-encoding.

```
web app ──► 1. Postgres: status = pending_stitch
        ──► 2. RabbitMQ: q.video.stitch ──► worker: R2 chunks → ffmpeg → R2
                        ▲                      │
      sweeper (every 30 min, backup)           ▼
                                    Postgres: status = done
```

Postgres is the source of truth. RabbitMQ hands out the work. If the broker is down when a recording ends, the job is still in Postgres and the sweeper publishes it later, so nothing is lost.

The web app needs the same `RABBITMQ_URL` as the worker. Without it, every recording waits for the sweeper.

## How a job stays safe

| Situation | What happens |
|---|---|
| Job is running | The worker writes `heartbeat_at` every 15s. |
| Connection to RabbitMQ drops | The worker keeps going, because its claim is in Postgres. RabbitMQ redelivers the message, and whoever gets it sees the job is taken and checks again in 30s. |
| Worker crashes | RabbitMQ redelivers the message. Another worker checks every 30s and takes over once the heartbeat is 2 minutes old. |
| Worker is redeployed (SIGTERM) | It stops the job and hands it back. This doesn't count as an attempt. |
| ffmpeg or a download hangs | It is stopped after 60s and retried. |
| Temporary error | Retried after 30s, 5 min and 30 min, through one retry queue per delay. |
| Chunks are missing | `incomplete`. The message goes to `q.media.dead`. |
| Every attempt failed | `failed`, with the reason in `last_error`. The message goes to `q.media.dead`. |
| Browser tab closed while recording | After 30 minutes without a new chunk, what was uploaded is stitched. |

Every claim has its own `claim_token`. A worker that lost its job can't overwrite the new owner's status.

## Deploying

It is a background process without an HTTP port. The host needs Bun and ffmpeg. From the repository root:

```
bun install --frozen-lockfile --production --filter video-worker
cd apps/video-worker && exec bun src/index.ts
```

Start Bun directly like this, so it receives SIGTERM and can hand its job back.


- Each process runs one job at a time. Add replicas to run more.
- It needs free disk space for the largest finished video, in the temp directory.
- Changing `RETRY_DELAYS_SECONDS` in `src/timing.ts` creates new retry queues. Changing `MAX_JOB_SECONDS` changes the arguments of `q.video.stitch`, so delete that queue first. The sweeper publishes its jobs again.
- The sweeper queries Postgres every `SWEEP_SECONDS`. Neon suspends after 5 idle minutes, so keep this well above 300.
