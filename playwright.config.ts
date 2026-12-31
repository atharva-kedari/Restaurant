import { defineConfig, devices } from "@playwright/test";

// Blank values override .env.local, so browser tests use sample data and never touch real services.
const blank = Object.fromEntries(["MONGODB_URI", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "CLERK_SECRET_KEY"].map((k) => [k, ""]));
const launchOptions = process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM, args: ["--no-sandbox", "--no-zygote"] } : {};

export default defineConfig({
  testDir: "e2e",
  use: { baseURL: "http://localhost:3100", launchOptions },
  projects: [{ name: "desktop", use: devices["Desktop Chrome"] }, { name: "mobile", use: devices["Pixel 7"] }],
  webServer: { command: "pnpm build && pnpm start -p 3100", url: "http://localhost:3100", env: blank, timeout: 180_000 },
});
