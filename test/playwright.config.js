const path = require("node:path");
const { defineConfig, devices } = require("@playwright/test");

const localUrl = "http://127.0.0.1:4000";
const siteUrl = process.env.SITE_TEST_URL ?? localUrl;

module.exports = defineConfig({
  testMatch: "site.spec.js",
  webServer: process.env.SITE_TEST_URL
    ? undefined
    : {
        command: "bundle exec ruby -run -e httpd _site --bind-address=127.0.0.1 --port=4000",
        cwd: path.resolve(__dirname, ".."),
        url: localUrl,
      },
  use: {
    baseURL: siteUrl,
    channel: process.env.SITE_TEST_BROWSER_CHANNEL,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
});
