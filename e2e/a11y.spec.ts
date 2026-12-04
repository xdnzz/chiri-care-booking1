import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const path of ["/maple", "/pulse"]) {
  test(`${path} has no axe violations and shows a focus ring`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 20_000 });

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);

    const rings: string[] = [];
    for (let step = 0; step < 6; step += 1) {
      await page.keyboard.press("Tab");
      const ring = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const style = getComputedStyle(el);
        const name = (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 48);
        return `${name} | ${style.outlineStyle} ${style.outlineWidth}`;
      });
      if (!ring) break;
      rings.push(ring);
      expect(ring, rings.join("\n")).toContain("solid");
      expect(ring, rings.join("\n")).not.toContain(" 0px");
    }
    expect(rings.length).toBeGreaterThan(2);

    const head = page.getByRole("button", { name: "Head", exact: true });
    await head.click();
    await expect(head).toHaveAttribute("aria-pressed", "true");
    const clickedOutline = await head.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(clickedOutline).not.toBe("solid");
  });
}
