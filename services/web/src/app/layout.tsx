import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import { AppProviders } from "@/Providers/app-providers";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("http://lerniex.me"),
  title: "Lerniex — Campus Coding Labs & Interactive Learning",
  description:
    "Next-generation interactive coding labs, block-based curriculum studio, and isolated sandboxes built for modern colleges and engineering teams.",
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

const THEME_INIT_SCRIPT = `
(function(){
  try {
    var stored = localStorage.getItem('lerniex-theme');
    var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var resolved = (stored === 'dark' || stored === 'light') ? stored : (systemDark ? 'dark' : 'light');
    var root = document.documentElement;
    root.dataset.theme = resolved;
    root.classList.toggle('dark', resolved === 'dark');
    root.style.colorScheme = resolved;
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={jetbrainsMono.variable}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
