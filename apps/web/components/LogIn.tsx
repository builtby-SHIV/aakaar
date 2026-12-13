import React from "react";
import { googleLogIn } from "../app/actions/actions";

interface LogInProps {
    variant?: "navbar" | "button" | "card";
    className?: string;
    label?: string;
    showIcon?: boolean;
    /** Where to go after signing in. */
    callbackUrl?: string;
}

function GoogleIcon({ className = "w-4 h-4" }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
            />
            <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
            />
            <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                fill="#FBBC05"
            />
            <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                fill="#EA4335"
            />
        </svg>
    );
}

export function LogIn({
    variant = "button",
    className = "",
    label,
    showIcon = true,
    callbackUrl,
}: LogInProps) {
    const returnTo = callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />;

    if (variant === "navbar") {
        return (
            <form action={googleLogIn} className="inline-flex">
                {returnTo}
                <button
                    type="submit"
                    name="action"
                    value="google"
                    className={`text-sm font-medium text-muted hover:text-foreground px-3 py-1.5 rounded-full hover:bg-surface-hover transition-colors cursor-pointer flex items-center gap-2 ${className}`}
                >
                    {showIcon && <GoogleIcon className="w-3.5 h-3.5" />}
                    <span>{label || "Sign in"}</span>
                </button>
            </form>
        );
    }

    if (variant === "card") {
        return (
            <div className={`p-8 rounded-xl border border-border bg-surface max-w-sm w-full text-center space-y-6 ${className}`}>
                <div className="space-y-2">
                    <span className="text-xs uppercase font-label tracking-widest text-muted">
                        Authentication
                    </span>
                    <h3 className="text-2xl font-bold text-foreground">
                        Welcome to Aakaar
                    </h3>
                    <p className="text-sm text-muted">
                        Sign in with your Google account to access your studio workspace and saved recordings.
                    </p>
                </div>

                <form action={googleLogIn}>
                    {returnTo}
                    <button
                        type="submit"
                        name="action"
                        value="google"
                        className="w-full py-2.5 px-4 bg-primary text-white hover:bg-primary-hover rounded-full font-medium text-sm transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                    >
                        {showIcon && <GoogleIcon className="w-4 h-4" />}
                        <span>{label || "Sign in with Google"}</span>
                    </button>
                </form>
            </div>
        );
    }

    // Default "button" variant
    return (
        <form action={googleLogIn} className={`inline-block ${className}`}>
            {returnTo}
            <button
                type="submit"
                name="action"
                value="google"
                className="w-full justify-center px-4 py-2.5 border border-border bg-surface hover:bg-surface-hover text-foreground text-sm font-medium rounded-full transition-all flex items-center gap-2.5 shadow-xs cursor-pointer"
            >
                {showIcon && <GoogleIcon className="w-4 h-4" />}
                <span>{label || "Sign in with Google"}</span>
            </button>
        </form>
    );
}

export default LogIn;
