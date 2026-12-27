/* oxlint-disable no-restricted-properties */

import { addTrailingSlash, removeTrailingSlash } from "@acdh-oeaw/lib";
import { createEnv, ValidationError } from "@acdh-oeaw/validate-env/astro";
import * as v from "valibot";

/**
 * Public variables are inlined at build time by `astro.config.ts`, and private variables are read from
 * `process.env` at runtime.
 *
 * Do not use the env object which `vite` provides on `import.meta` in this file: `astro` inlines the
 * values of private variables as well, and even mentioning it in a comment is enough to trigger that.
 */
function getEnvironment(): Record<string, unknown> {
	/** Scripts and e2e tests don't run in `vite`, so public variables are not inlined. */
	const publicEnv = typeof __PUBLIC_ENV__ === "undefined" ? {} : __PUBLIC_ENV__;
	const isServer = typeof document === "undefined";

	return isServer ? { ...process.env, ...publicEnv } : { ...publicEnv };
}

const environment = getEnvironment();

export const env = createEnv({
	schemas: {
		system(environment) {
			const schema = v.object({
				NODE_ENV: v.optional(v.picklist(["development", "production", "test"]), "production"),
			});

			const result = v.safeParse(schema, environment);

			if (!result.success) {
				throw new ValidationError(
					`Invalid or missing environment variables.\n${v.summarize(result.issues)}`,
				);
			}

			return result.output;
		},
		private(environment) {
			const schema = v.object({
				CI: v.optional(v.pipe(v.unknown(), v.transform(Boolean), v.boolean())),
				KEYSTATIC_GITHUB_CLIENT_ID: v.optional(v.pipe(v.string(), v.nonEmpty())),
				KEYSTATIC_GITHUB_CLIENT_SECRET: v.optional(v.pipe(v.string(), v.nonEmpty())),
				KEYSTATIC_SECRET: v.optional(v.pipe(v.string(), v.nonEmpty())),
			});

			const result = v.safeParse(schema, environment);

			if (!result.success) {
				throw new ValidationError(
					`Invalid or missing environment variables.\n${v.summarize(result.issues)}`,
				);
			}

			return result.output;
		},
		public(environment) {
			const schema = v.object({
				PUBLIC_APP_BASE_PATH: v.optional(v.pipe(v.string(), v.nonEmpty())),
				PUBLIC_APP_BASE_URL: v.pipe(v.string(), v.url(), v.transform(removeTrailingSlash)),
				PUBLIC_APP_BOTS: v.optional(v.picklist(["disabled", "enabled"]), "disabled"),
				PUBLIC_APP_GOOGLE_SITE_VERIFICATION: v.optional(v.pipe(v.string(), v.nonEmpty())),
				PUBLIC_APP_IMPRINT_SERVICE_BASE_URL: v.pipe(
					v.string(),
					v.url(),
					v.transform(removeTrailingSlash),
				),
				PUBLIC_APP_MATOMO_BASE_URL: v.optional(
					v.pipe(v.string(), v.url(), v.transform(addTrailingSlash)),
				),
				PUBLIC_APP_MATOMO_ID: v.optional(
					v.pipe(v.string(), v.transform(Number), v.number(), v.integer(), v.minValue(1)),
				),
				PUBLIC_APP_SERVICE_ID: v.pipe(
					v.string(),
					v.transform(Number),
					v.number(),
					v.integer(),
					v.minValue(1),
				),
				PUBLIC_KEYSTATIC_GITHUB_APP_SLUG: v.optional(v.pipe(v.string(), v.nonEmpty())),
				PUBLIC_KEYSTATIC_GITHUB_REPO_NAME: v.optional(v.pipe(v.string(), v.nonEmpty())),
				PUBLIC_KEYSTATIC_GITHUB_REPO_OWNER: v.optional(v.pipe(v.string(), v.nonEmpty())),
				PUBLIC_KEYSTATIC_MODE: v.optional(v.picklist(["github", "local"]), "local"),
			});

			const result = v.safeParse(schema, environment);

			if (!result.success) {
				throw new ValidationError(
					`Invalid or missing environment variables.\n${v.summarize(result.issues)}`,
				);
			}

			return result.output;
		},
	},
	environment,
	validation: v.parse(
		v.optional(v.picklist(["disabled", "enabled", "public"]), "enabled"),
		environment.ENV_VALIDATION,
	),
});
