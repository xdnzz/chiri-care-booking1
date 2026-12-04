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

    const images = page.locator("button img");
    await expect(images).toHaveCount(13);
    for (const image of await images.all()) {
      await expect(image).toHaveAttribute("alt", "");
      await expect(image).toHaveAttribute("aria-hidden", "true");
    }

    const radios = page.getByRole("radio");
    await radios.first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(radios.nth(1)).toBeFocused();
    await expect(radios.nth(1)).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("ArrowLeft");
    await expect(radios.first()).toBeFocused();
    await expect(radios.first()).toHaveAttribute("aria-checked", "true");

    const someoneElse = page.getByRole("switch");
    await someoneElse.focus();
    await page.keyboard.press("Enter");
    await expect(someoneElse).toHaveAttribute("aria-checked", "true");

    const patientName = page.getByRole("textbox", { name: "Patient's name" });
    const patientAge = page.getByRole("textbox", { name: "Patient age" });
    await page.keyboard.press("Tab");
    await expect(patientName).toBeFocused();
    await expect(patientName).toHaveAttribute("autocomplete", "off");
    const nameRing = await patientName.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(nameRing).toBe("solid");
    await page.keyboard.press("Tab");
    await expect(patientAge).toBeFocused();
    const ageRing = await patientAge.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(ageRing).toBe("solid");

    await patientAge.pressSequentially("D12a3");
    await expect(patientAge).toHaveValue("123");
    await patientAge.fill("999");
    await expect(page.locator("#patient-age-error")).toContainText("0 to 120");
    await expect(patientAge).toHaveAttribute("aria-invalid", "true");

    const openResults = await new AxeBuilder({ page }).analyze();
    expect(openResults.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
  });
}
