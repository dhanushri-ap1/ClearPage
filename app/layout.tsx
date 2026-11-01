import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/lib/context/AppContext";
import { ComfortPanel } from "@/components/accessibility/ComfortPanel";
import { MagnifierLens } from "@/components/accessibility/MagnifierLens";

export const metadata: Metadata = {
  title: "ClearPage — Accessible Adaptive Learning",
  appleWebApp: { capable: true, title: "ClearPage", statusBarStyle: "default" },
  icons: { icon: "/app-icon-192.png", apple: "/app-icon-192.png" },
  description: "AI-powered adaptive learning platform designed for learners with ADHD, dyslexia, and low vision.",
};

export const viewport: Viewport = { themeColor: "#222a3b", viewportFit: "cover" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Lexend:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AppProvider>
          <ComfortPanel />
          <div id="page-content">{children}</div>
          <MagnifierLens />
        </AppProvider>
      </body>
    </html>
  );
}
