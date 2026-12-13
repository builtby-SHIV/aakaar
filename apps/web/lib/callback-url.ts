/** Only allows paths on this site, so a login link can't send people somewhere else afterwards. */
export function safeCallbackUrl(value: unknown): string {
    const fallback = "/dashboard";
    if (typeof value !== "string" || !value.startsWith("/"))
        return fallback;
    const base = "http://internal.invalid";
    try {
        const url = new URL(value, base);
        return url.origin === base ? `${url.pathname}${url.search}${url.hash}` : fallback;
    } catch {
        return fallback;
    }
}
