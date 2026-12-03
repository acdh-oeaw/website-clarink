import { locales } from "@/lib/i18n/locales";
import { expect, test } from "~/e2e/lib/test";

test.describe("imprint page", () => {
	test("should have document title", async ({ createImprintPage }) => {
		for (const locale of locales) {
			const { i18n, imprintPage } = await createImprintPage(locale);
			await imprintPage.goto();

			await expect(imprintPage.page).toHaveTitle(
				[i18n.t("ImprintPage.meta.title"), i18n.messages.metadata.title].join(" | "),
			);
		}
	});

	test("shows the localized imprint heading", async ({ createImprintPage }) => {
		for (const locale of locales) {
			const { imprintPage, i18n } = await createImprintPage(locale);
			await imprintPage.goto();

			await expect(imprintPage.title).toHaveText(i18n.t("ImprintPage.title"));
		}
	});

	test("should not have any automatically detectable accessibility issues", async ({
		createAccessibilityScanner,
		createImprintPage,
	}) => {
		for (const locale of locales) {
			const { imprintPage } = await createImprintPage(locale);
			await imprintPage.goto();

			const { getViolations } = await createAccessibilityScanner();
			expect(await getViolations()).toEqual([]);
		}
	});
});
