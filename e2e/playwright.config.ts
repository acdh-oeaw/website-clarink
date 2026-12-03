/* oxlint-disable no-restricted-properties */

import * as fs from "node:fs";
import { loadEnvFile } from "node:process";

import { isNonEmptyString } from "@acdh-oeaw/lib";
import { defineConfig, devices, type PlaywrightTestConfig } from "@playwright/test";
import isCI from "is-in-ci";

// Load the highest-priority file first so the Playwright VS Code extension gets the same environment.
for (const envFilePath of [".env.test.local", ".env.local", ".env.test", ".env"]) {
	if (fs.existsSync(envFilePath)) {
		loadEnvFile(envFilePath);
	}
}

function getConfig():
	| { kind: "remote"; baseUrl: string; webServer: undefined }
	| { kind: "local"; baseUrl: string; webServer: PlaywrightTestConfig["webServer"] } {
	const remoteBaseUrl = process.env.PLAYWRIGHT_TEST_APP_BASE_URL;

	if (isNonEmptyString(remoteBaseUrl)) {
		return {
			kind: "remote",
			baseUrl: remoteBaseUrl,
			webServer: undefined,
		};
	}

	const port = Number(process.env.PORT) || 3000;
	const baseUrl = `http://localhost:${String(port)}`;

	return {
		kind: "local",
		baseUrl,
		webServer: {
			command: `pnpm run start --port ${String(port)}`,
			url: baseUrl,
			reuseExistingServer: !isCI,
		},
	};
}

const config = getConfig();

export default defineConfig({
	testDir: "../e2e",
	fullyParallel: true,
	forbidOnly: isCI,
	retries: isCI ? 2 : 0,
	maxFailures: 10,
	workers: isCI ? 1 : undefined,
	reporter: isCI ? [["github"], ["html", { open: "never" }]] : [["html"]],
	use: {
		baseURL: config.baseUrl,
		screenshot: "on-first-failure",
		trace: "on-first-retry",
	},
	projects: [
		{
			name: "chromium",
			use: { ...devices["Desktop Chrome"], channel: "chromium" },
		},
		{
			name: "firefox",
			use: { ...devices["Desktop Firefox"] },
		},
		{
			name: "webkit",
			use: { ...devices["Desktop Safari"] },
		},
	],
	webServer: config.webServer,
});
