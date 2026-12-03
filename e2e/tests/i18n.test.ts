import { locales } from "@/lib/i18n/locales";
import { localeToPrefix } from "@/lib/i18n/routing";
import { expect, test } from "~/e2e/lib/test";

test.describe("locale routing", () => {
	test.use({ locale: "de-AT" });

	test("redirects the root to English and serves both locale homepages", async ({ page }) => {
		await page.goto("/");
		await expect(page).toHaveURL(/\/en\/?$/);

		for (const locale of locales) {
			const response = await page.goto(`/${localeToPrefix[locale]}/`);
			expect(response?.status()).toBe(200);
			await expect(page.locator("html")).toHaveAttribute("lang", locale);
		}
	});

	test("returns a localized, non-indexable 404", async ({ createI18n, page }) => {
		const i18n = await createI18n("de-AT");
		const response = await page.goto("/de/unknown");
		expect(response?.status()).toBe(404);
		await expect(page.getByRole("heading", { name: i18n.t("NotFoundPage.title") })).toBeVisible();
		await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
	});
});
