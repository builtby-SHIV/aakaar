export class PermanentError extends Error {
    constructor(
        public readonly status: "incomplete" | "failed",
        message: string,
    ) {
        super(message);
        this.name = "PermanentError";
    }
}

export class LostClaimError extends Error {
    constructor(message = "This worker no longer owns the job") {
        super(message);
        this.name = "LostClaimError";
    }
}

export class ShutdownError extends Error {
    constructor() {
        super("Worker is shutting down");
        this.name = "ShutdownError";
    }
}
