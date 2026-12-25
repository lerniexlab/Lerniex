const useStandalone =
  process.env.NEXT_OUTPUT_STANDALONE === "true" ||
  (process.env.NEXT_OUTPUT_STANDALONE !== "false" && process.platform !== "win32");

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(useStandalone ? { output: "standalone" } : {}),
  async rewrites() {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl.replace(/\/+$/, "")}/api/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
