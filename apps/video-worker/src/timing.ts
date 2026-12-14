export const HEARTBEAT_SECONDS = 15;
export const LEASE_SECONDS = 120;
export const STALL_SECONDS = 60;
export const ABANDONED_MINUTES = 30;
export const RETRY_DELAYS_SECONDS = [30, 300, 1800];
export const MAX_ATTEMPTS = RETRY_DELAYS_SECONDS.length + 1;
