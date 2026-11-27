import { expect, test, type Locator, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function tabTo(page: Page, target: Locator) {
  for (let attempt = 0; attempt < 35; attempt++) {
    if (await target.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error("Couldn’t reach the target by tabbing");
}

test("Study Home leads to Learn, Practice, and the next concept", async ({ page }) => {
  await page.goto("/student");
  await expect(page.getByRole("heading", { name: "Study home", exact: true })).toBeVisible();
  const initial = await page.locator("#continue-heading").innerText();
  await tabTo(page, page.getByRole("link", { name: "Continue lesson", exact: true }));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: initial, level: 1, exact: true })).toBeVisible();
  await tabTo(page, page.getByRole("button", { name: "Go to practice", exact: true }));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Try a quick challenge", exact: true })).toBeFocused();
  await tabTo(page, page.getByRole("button", { name: "See what’s next", exact: true }));
  await page.keyboard.press("Enter");
  const next = await page.locator("#study-stage-heading").innerText();
  await tabTo(page, page.getByRole("button", { name: "Mark done and start next", exact: true }));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: next, level: 1, exact: true })).toBeFocused();
});

test("setup offers the library and photo scan directly", async ({ page }) => {
  await page.goto("/student/start");
  await page.getByRole("button", { name: "Skip comfort setup" }).click();
  const scan = page.getByRole("link", { name: /^Take a photo/ });
  await expect(scan).toHaveAttribute("href", "/student/scan");
  await page.getByRole("link", { name: /^Choose from library/ }).click();
  await expect(page.getByRole("heading", { name: "Library", exact: true })).toBeVisible();
});

test("My Map opens topics from the current study material", async ({ page }) => {
  await page.goto("/student/map");
  const current = page.locator("main [aria-current=step]");
  const title = (await current.innerText()).replace(/ · Current$/, "");
  await current.click();
  await expect(page.getByRole("heading", { name: title, level: 1, exact: true })).toBeVisible();
});

test("axe finds no A or AA violations on the study entry screens", async ({ page }) => {
  for (const route of ["/student", "/student/start", "/student/map", "/student/thoughts"]) {
    await page.goto(route);
    await expect(page.getByRole("main")).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })), route).toEqual([]);
  }
});

test("Comfort keeps large text in view and returns focus", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/student");
  await page.getByRole("button", { name: "Comfort", exact: true }).focus();
  await page.keyboard.press("Alt+c");
  const drawer = page.getByRole("complementary", { name: "Make it comfortable" });
  await expect(drawer.getByRole("heading")).toBeFocused();
  await drawer.getByRole("combobox", { name: "Text size" }).selectOption("64");
  await drawer.getByRole("combobox", { name: "Theme" }).selectOption("yellow-black");
  await expect(drawer.locator(".comfort-copy")).toHaveCSS("font-size", "64px");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Comfort", exact: true })).toBeFocused();
});

test("Parked Thoughts keeps a text note after reload", async ({ page }) => {
  await page.goto("/student/thoughts");
  await page.getByRole("textbox", { name: "Thought to keep for later" }).fill("Look up this concept later.");
  await page.getByRole("button", { name: "Park thought" }).click();
  await expect(page.getByRole("status")).toHaveText("Thought parked. You can get back to it later.");
  await page.reload();
  await expect(page.getByRole("listitem").filter({ hasText: "Look up this concept later." })).toBeVisible();
});

test("Reader and the specialist spaces open the same topic", async ({ page }) => {
  await page.goto("/student/reader");
  const title = await page.locator("#lesson-title").innerText();
  await expect(page.getByRole("article", { name: "Lesson explanation" })).toBeVisible();
  await page.getByRole("navigation", { name: "Study format" }).getByRole("link", { name: "Learning spaces" }).click();
  await page.getByRole("link", { name: /^Low Vision Space/ }).first().click();
  await expect(page.getByRole("heading", { name: title, level: 1, exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Listen to this concept" })).toBeVisible();
});

test("yellow theme keeps the lesson, primary action and step markers readable", async ({ page }) => {
  await page.goto("/student/low-vision");
  await page.getByRole("button", { name: "Comfort", exact: true }).click();
  const panel = page.getByRole("complementary", { name: "Make it comfortable" });
  await panel.getByRole("combobox", { name: "Theme" }).selectOption("yellow-black");
  await panel.getByRole("button", { name: "Done" }).click();

  async function contrast(locator: Locator) {
    return locator.evaluate((element) => {
      const level = (color: string) => {
        const rgb = (color.match(/\d+(?:\.\d+)?/g) ?? []).slice(0, 3).map((value) => Number(value) / 255)
          .map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
        return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
      };
      let surface: Element | null = element;
      while (surface && getComputedStyle(surface).backgroundColor === "rgba(0, 0, 0, 0)") surface = surface.parentElement;
      const foreground = level(getComputedStyle(element).color);
      const background = level(getComputedStyle(surface ?? document.body).backgroundColor);
      return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
    });
  }

  expect(await contrast(page.locator(".low-vision-lesson .comfort-copy p"))).toBeGreaterThanOrEqual(7);
  const practice = page.getByRole("button", { name: "Go to practice" });
  expect(await contrast(practice)).toBeGreaterThanOrEqual(7);
  await practice.click();
  expect(await contrast(page.locator('.lesson-stage-track [data-visited="true"] > span').first())).toBeGreaterThanOrEqual(7);
});