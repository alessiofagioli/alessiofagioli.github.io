const { expect, test } = require("@playwright/test");

const pages = [
  { path: "/", label: "About", heading: "Alessio Fagioli" },
  { path: "/research/", label: "Research", heading: "Research" },
  { path: "/publications/", label: "Publications", heading: "Publications" },
  { path: "/teaching/", label: "Teaching", heading: "Teaching" },
  { path: "/service/", label: "Academic service", heading: "Academic service" },
];

test("navigates through every academic page", async ({ page }) => {
  await page.goto("/");
  const nav = page.locator("#navbar");
  const toggle = nav.getByRole("button", { name: "Toggle navigation" });
  for (const [index, current] of pages.entries()) {
    await page.waitForLoadState("domcontentloaded");
    await expect(page.getByRole("heading", { name: current.heading, level: 1 })).toBeVisible();
    if (await toggle.isVisible()) {
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
    }
    await expect(nav.locator(".nav-link[href]")).toHaveCount(pages.length);
    await expect(nav.locator(".nav-item.active a")).toHaveAttribute("href", current.path);
    const next = pages[(index + 1) % pages.length];
    await nav.getByRole("link", { name: next.label, exact: true }).click();
    await expect(page).toHaveURL(next.path);
  }
});

test("keeps the fixed navbar clear of the page title at tablet widths", async ({ page, isMobile }) => {
  test.skip(isMobile, "The desktop project exercises intermediate viewport widths.");
  for (const width of [576, 600, 620, 768, 864]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/publications/");
    const toggle = page.getByRole("button", { name: "Toggle navigation" });
    if (width < 864) {
      await expect(toggle).toBeVisible();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(page.locator("#navbarNav")).toBeHidden();
    } else {
      await expect(toggle).toBeHidden();
    }

    const navbar = await page.locator("#navbar").boundingBox();
    const heading = await page.getByRole("heading", { name: "Publications", level: 1 }).boundingBox();
    expect(navbar.y + navbar.height).toBeLessThan(heading.y);

    if (width === 600) {
      await toggle.click();
      await expect(page.getByRole("link", { name: "Academic service" })).toBeVisible();
      await toggle.click();
      await expect(page.locator("#navbarNav")).toBeHidden();
    }
  }
});

test("opens Publications from the global search menu", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Toggle navigation" });
  if (await toggle.isVisible()) await toggle.click();
  await page.getByRole("button", { name: "Open search" }).click();
  const search = page.locator("ninja-keys input");
  await search.fill("Publications");
  await search.press("Enter");
  await expect(page).toHaveURL("/publications/");
});

test("filters and restores the list, with feedback for each result", async ({ page }) => {
  await page.goto("/publications/");
  const filter = page.getByRole("searchbox", { name: "Filter publications" });
  const status = page.getByRole("status");
  const entries = page.locator("ol.bibliography > li");
  const visibleEntries = page.locator("ol.bibliography > li:visible");
  const years = page.locator("h2.bibliography:visible");
  const total = await entries.count();
  expect(total).toBeGreaterThan(1);
  await expect(status).toHaveText(`${total} publications`);

  await filter.fill("  WrItEr   Identification  ");
  await expect(status).toHaveText("1 publication");
  await expect(visibleEntries).toHaveCount(1);
  await expect(visibleEntries).toContainText("Writer Identification");
  await expect(years).toHaveText("2024");

  await filter.fill("no-matching-publication-123");
  await expect(status).toHaveText("No publications found.");
  await expect(visibleEntries).toHaveCount(0);
  await expect(years).toHaveCount(0);

  await filter.clear();
  await expect(status).toHaveText(`${total} publications`);
  await expect(visibleEntries).toHaveCount(total);
});

test("opens a publication permalink and still supports shared searches", async ({ page }) => {
  const id = "fagioli2026sage-networks";
  await page.goto("/publications/?q=SAGE-networks");
  const filter = page.getByRole("searchbox", { name: "Filter publications" });
  const status = page.getByRole("status");
  await expect(status).toHaveText("1 publication");

  await page.goto("/publications/#WrItEr%20Identification");
  await expect(status).toHaveText("1 publication");
  await expect(page.locator("ol.bibliography > li:visible")).toContainText("Writer Identification");

  await page.evaluate((publication) => {
    location.hash = publication;
  }, id);
  const entry = page.locator(`#${id}`);
  await expect(filter).toBeEmpty();
  await expect(status).toHaveText(/^\d+ publications$/);
  await expect(entry).toBeInViewport();

  await page.reload();
  await expect(filter).toBeEmpty();
  await expect(entry).toBeInViewport();
});

test("shows one publication year on each venue line", async ({ page }) => {
  await page.goto("/publications/");
  const dates = await page.locator("ol.bibliography").evaluateAll((lists) =>
    lists.flatMap((list) =>
      Array.from(list.children, (entry) => ({
        year: list.previousElementSibling.textContent.trim(),
        venue: entry.querySelector(".periodical").textContent,
      }))
    )
  );
  expect(dates.length).toBeGreaterThan(0);
  for (const { year, venue } of dates) {
    expect(venue.match(/\b(?:19|20)[0-9]{2}\b/g), venue).toEqual([year]);
  }
  await expect(page.locator("#fagioli2025human-based .periodical").first()).toContainText("ECCV Workshops");
  await page.getByRole("searchbox", { name: "Filter publications" }).fill("2024");
  await expect(page.locator("h2.bibliography:visible")).toHaveText("2024");
});

test("shows the named portrait and puts email first in the profile icons", async ({ page, isMobile }) => {
  await page.goto("/");
  const portrait = page.getByRole("img", { name: "Alessio Fagioli", exact: true });
  await expect(portrait).toBeVisible();
  expect(await portrait.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  if (isMobile) expect((await portrait.boundingBox()).width).toBeLessThanOrEqual(240);
  const profiles = page.getByRole("list", { name: "Profile links" });
  const expectedLinks = [
    ["Email", "mailto:alessio.fagioli@unicamillus.org"],
    ["GitHub", "https://github.com/alessiofagioli"],
    ["ORCID", "https://orcid.org/0000-0002-8111-9120"],
    ["Google Scholar", "https://scholar.google.com/citations?user=qdK5F9cAAAAJ"],
    ["LinkedIn", "https://www.linkedin.com/in/alessiofagioli"],
  ];
  const links = profiles.getByRole("link");
  await expect(links).toHaveCount(expectedLinks.length);
  for (const [index, [name, url]] of expectedLinks.entries()) {
    await expect(links.nth(index)).toHaveAccessibleName(name);
    await expect(links.nth(index)).toHaveAttribute("href", url);
  }
});

test("shows homepage milestones, featured papers and working research links", async ({ page }) => {
  await page.goto("/");
  const news = page.getByRole("region", { name: "News", exact: true });
  await expect(news.locator(".home-news-date")).toHaveText(["May 2026", "Mar 2026", "2025", "Aug 2025", "Sep 2024"]);
  const selected = page.getByRole("region", { name: "Selected publications", exact: true });
  await expect(selected.locator("ol.bibliography > li")).toHaveCount(4);
  await expect(selected.locator("abbr.badge")).toHaveCount(4);
  await expect(selected.locator(".preview")).toHaveCount(0);
  await expect(selected.locator("#cascio2025a").getByRole("button", { name: "Code", exact: true })).toHaveAttribute(
    "href",
    "https://github.com/Markz88/WiPER"
  );
  await expect(selected.locator("#kalashami2026fast").getByRole("button", { name: "Code", exact: true })).toHaveAttribute(
    "href",
    "https://github.com/MahsaPourhossein/cardiac-lv-localisation"
  );
  await expect(selected.locator("#cascio2025a").getByRole("button", { name: "PDF", exact: true })).toHaveAttribute(
    "href",
    "https://www.nature.com/articles/s41597-025-05804-0.pdf"
  );
  await expect(selected.locator("#elgawly2026machine").getByRole("button", { name: "PDF", exact: true })).toHaveAttribute(
    "href",
    "https://air.uniud.it/retrieve/9783c932-de51-4ecd-abeb-037efab0e50d/Machine_Learning_for_Multiple_Sclerosis_A_Systematic_Review_of_Data_and_Methodologies.pdf"
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", "https://alessiofagioli.github.io/");
  await expect(page.getByRole("link", { name: "UniCamillus", exact: true })).toHaveAttribute(
    "href",
    "https://unicamillus.org/en/lecturers/alessio-fagioli/"
  );

  const interests = page.locator('.about-copy a[href^="/research/#"]');
  await expect(interests).toHaveCount(6);
  const paths = await interests.evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  for (const path of paths) {
    await page.goto(path);
    const heading = page.locator(path.slice(path.indexOf("#")));
    await expect(heading).toBeInViewport();
    await expect(heading.locator("..").getByRole("link")).toHaveAttribute("href", /^\/publications\/#/);
  }
});
