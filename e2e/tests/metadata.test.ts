import { getIntlLanguage, locales } from "@/lib/i18n/locales";
import { localeToPrefix } from "@/lib/i18n/routing";
import { expect, test } from "~/e2e/lib/test";

test("publishes canonical and alternate homepage URLs", async ({ createIndexPage }) => {
	for (const locale of locales) {
		const { indexPage } = await createIndexPage(locale);
		await indexPage.goto();
		const { page } = indexPage;
		const canonical = page.locator('link[rel="canonical"]');

		await expect(canonical).toHaveAttribute("href", new RegExp(`/${localeToPrefix[locale]}/$`));
		await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
			"content",
			(await canonical.getAttribute("href"))!,
		);

		for (const alternate of locales) {
			await expect(page.locator(`link[rel="alternate"][hreflang="${alternate}"]`)).toHaveAttribute(
				"href",
				new RegExp(`/${localeToPrefix[alternate]}/$`),
			);
		}
	}
});

test("serves a sitemap index and localized RSS feeds", async ({ request }) => {
	const sitemap = await request.get("/sitemap-index.xml");
	await expect(sitemap).toBeOK();
	expect(await sitemap.text()).toContain("<sitemapindex");

	for (const locale of locales) {
		const feed = await request.get(`/${localeToPrefix[locale]}/rss.xml`);
		await expect(feed).toBeOK();
		expect(await feed.text()).toContain(`<language>${getIntlLanguage(locale)}</language>`);
	}
});
