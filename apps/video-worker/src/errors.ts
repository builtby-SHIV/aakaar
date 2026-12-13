/** Retrying cannot help, so the job goes straight to the dead-letter queue. */
export class PermanentError extends Error {
    constructor(
        public readonly status: "incomplete" | "failed",
        message: string,
    ) {
        super(message);
        this.name = "PermanentError";
    }
}

/** Another worker owns the job now, or the recording was finalized again. */
export class LostClaimError extends Error {
    constructor(message = "This worker no longer owns the job") {
        super(message);
        this.name = "LostClaimError";
    }
}

/** The process is stopping. The job goes back without using up an attempt. */
export class ShutdownError extends Error {
    constructor() {
        super("Worker is shutting down");
        this.name = "ShutdownError";
    }
}
