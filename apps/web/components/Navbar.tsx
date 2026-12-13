"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import LogOut from "./LogOut";

interface NavbarProps {
  mode?: "landing" | "app";
}

const LANDING_LINKS = [
  { href: "#demo", label: "Editor" },
  { href: "#workflow", label: "How it works" },
  { href: "#formats", label: "Templates" },
];

const APP_LINKS = [
  { href: "/dashboard", label: "Projects" },
  { href: "/brand", label: "Brand kit" },
  { href: "/templates", label: "Templates" },
];

export function Navbar({ mode = "landing" }: NavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const landing = mode === "landing";
  const links = landing ? LANDING_LINKS : APP_LINKS;

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b backdrop-blur-md transition-colors duration-200 ${
        landing ? "theme-dark !bg-ink/85" : "bg-background/85"
      } ${scrolled ? "border-border" : "border-transparent"}`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Logo size="md" href="/" />

        <nav aria-label="Main" className="hidden md:flex items-center gap-7 text-sm">
          {links.map(({ href, label }) => {
            const active = !landing && pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap transition-colors duration-150 ${
                  active ? "text-foreground" : "text-muted hover:text-foreground"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {landing ? (
            <Link
              href="/login"
              className="hidden sm:inline-flex h-10 items-center px-3 text-sm text-muted transition-colors hover:text-foreground"
            >
              Sign in
            </Link>
          ) : (
            <LogOut variant="navbar" />
          )}
          <Link
            href={landing ? "/video-meet" : "/dashboard"}
            className={`${landing ? "inline-flex" : "hidden sm:inline-flex"} h-10 items-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover`}
          >
            {landing ? "Start recording" : "New studio"}
          </Link>
        </div>
      </div>

      {!landing && (
        <nav aria-label="Main" className="md:hidden flex h-11 items-center gap-6 overflow-x-auto px-5 text-sm">
          {links.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap ${active ? "text-foreground font-medium" : "text-muted hover:text-foreground"}`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
