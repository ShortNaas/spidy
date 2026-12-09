import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  timeout: 60000,
  retries: 0,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: process.env.PLAYWRIGHT_TEST_BASE_URL || "http://127.0.0.1:3000",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      testIgnore: /devices\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: {
          args: [
            "--font-render-hinting=none",
            "--disable-lcd-text",
            "--disable-font-subpixel-positioning",
          ],
        },
      },
    },
    // Phone and tablet profiles (viewport, pixel ratio, touch, user agent) for the device checks
    { name: "android-phone", testMatch: /devices\.spec\.ts/, use: { ...devices["Pixel 7"] } },
    { name: "android-tablet", testMatch: /devices\.spec\.ts/, use: { ...devices["Galaxy Tab S9"] } },
    { name: "android-landscape", testMatch: /devices\.spec\.ts/, use: { ...devices["Galaxy S24 landscape"] } },
    { name: "iphone-se", testMatch: /devices\.spec\.ts/, use: { ...devices["iPhone SE (3rd gen)"] } },
    { name: "iphone", testMatch: /devices\.spec\.ts/, use: { ...devices["iPhone 15 Pro"] } },
    { name: "ipad", testMatch: /devices\.spec\.ts/, use: { ...devices["iPad Mini"] } },
    { name: "ipad-landscape", testMatch: /devices\.spec\.ts/, use: { ...devices["iPad Pro 11 landscape"] } },
  ],
  webServer: {
    command: "./node_modules/.bin/next start -H 127.0.0.1 -p 3000",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: false,
    timeout: 60000,
    env: {
      NODE_ENV: "production",
      SALT: process.env.SALT || "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
      NODE_OPTIONS: "--no-network-family-autoselection",
    },
  },
});
