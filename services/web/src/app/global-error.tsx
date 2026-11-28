"use client";

import { ErrorScreen } from "@/components/error-screen";

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body>
        <ErrorScreen onRetry={reset} />
      </body>
    </html>
  );
}
