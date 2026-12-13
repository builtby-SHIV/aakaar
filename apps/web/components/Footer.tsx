import Link from "next/link";
import { Logo } from "./Logo";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/video-meet", label: "Recording studio" },
      { href: "/editor/demo", label: "Editor" },
      { href: "/templates", label: "Templates" },
      { href: "/brand", label: "Brand kit" },
    ],
  },
  {
    title: "Workspace",
    links: [
      { href: "/dashboard", label: "Projects" },
      { href: "/login", label: "Sign in" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-16 pb-10">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-[2fr_1fr_1fr]">
          <div className="col-span-2 space-y-4 md:col-span-1">
            <Logo size="md" />
            <p className="max-w-xs text-sm leading-relaxed text-muted">
              Record remote podcasts on separate tracks and edit them without leaving the browser.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title} className="space-y-4">
              <p className="font-label text-[11px] uppercase tracking-[0.14em] text-muted">{col.title}</p>
              <ul className="space-y-2.5 text-sm">
                {col.links.map(({ href, label }) => (
                  <li key={label}>
                    <Link href={href} className="text-foreground/80 transition-colors hover:text-foreground">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Aakaar</p>
          <p>Made for people who make shows.</p>
        </div>
      </div>
    </footer>
  );
}
