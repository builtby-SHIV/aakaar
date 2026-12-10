import type { Metadata } from "next";
import "@livekit/components-styles";
import localFont from "next/font/local";
import { ClientStoreProvider } from "../providers/clientStoreProvider";
import { MeetingStoreProvider } from "../providers/meetingStoreProvider";
import { TRPCReactProvider } from "../trpc/client";
import { ToastContainer } from "../components/ui/Toast";
import "./globals.css";
import { SessionProvider } from "next-auth/react";

const geist = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist",
  weight: "100 900",
  display: "swap",
});

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aakaar — In-Browser Podcast Studio & Video Engine",
  description: "Record together. Edit without leaving. Low-latency multitrack studio and lightweight browser video editor with developer-grade precision.",
  openGraph: {
    title: "Aakaar — In-Browser Podcast Studio & Video Engine",
    description: "Record together. Edit without leaving. Zero desktop installs, local multitrack audio isolation, and instant timeline assembly.",
    images: ["/og-image.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aakaar — In-Browser Podcast Studio & Video Engine",
    description: "Record together. Edit without leaving. Zero desktop installs, local multitrack audio isolation, and instant timeline assembly.",
    images: ["/og-image.jpg"],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable}`}
    >
      <body className="font-sans antialiased bg-background text-foreground min-h-screen selection:bg-primary selection:text-primary-foreground">
        <SessionProvider>
          <TRPCReactProvider>
            <ClientStoreProvider>
              <MeetingStoreProvider>
                {children}
                <ToastContainer />
              </MeetingStoreProvider>
            </ClientStoreProvider>
          </TRPCReactProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
