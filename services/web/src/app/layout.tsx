import type { Metadata } from "next";
import { AppProviders } from "@/components/app-providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lerniex Platform",
  description: "Next-Generation Code Execution & Sandbox Environment",
  icons: {
    icon: [
      { url: "/lernix/favicon.ico" },
      { url: "/lernix/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/lernix/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/lernix/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/lernix/site.webmanifest",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
