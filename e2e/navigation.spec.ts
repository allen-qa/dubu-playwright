import { test, expect } from "@playwright/test";

test.describe("Navigation", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    // Wait for page loader to finish and nav to appear
    await page.waitForSelector("nav", { state: "visible", timeout: 10000 });
    // Extra wait for loader exit animation
    await page.waitForTimeout(1500);
  });

  test("navbar renders with all section links", async ({ page }) => {
    const navLinks = ["Home", "About", "Menu", "Gallery", "News", "Contact"];
    for (const name of navLinks) {
      await expect(
        page.locator(`nav a[href="#${name.toLowerCase()}"]`).first()
      ).toBeAttached();
    }
  });

  test("Order button navigates to /order", async ({ page, isMobile }) => {
    if (isMobile) {
      await page.locator('[aria-label="Toggle menu"]').click();
      await page.waitForTimeout(600);
      await page.locator("text=Order Online").click();
    } else {
      await page.locator('nav a[href="/order"]').first().click();
    }
    await expect(page).toHaveURL("/order");
  });

  test("Reserve button navigates to /reservation", async ({ page, isMobile }) => {
    if (isMobile) {
      await page.locator('[aria-label="Toggle menu"]').click();
      await page.waitForTimeout(600);
      await page.locator("text=Reserve a Table").click();
    } else {
      await page.locator('nav a[href="/reservation"]').first().click();
    }
    await expect(page).toHaveURL("/reservation");
  });

  test("navbar changes style on scroll", async ({ page }) => {
    const nav = page.locator("nav").first();

    // Scroll down past threshold
    await page.evaluate(() => window.scrollTo(0, 300));
    await page.waitForTimeout(800);

    // Should now have the scrolled background class (not bg-transparent)
    const classes = await nav.getAttribute("class");
    expect(classes).not.toContain("bg-transparent");
  });

  test("desktop nav links scroll to sections", async ({ page, isMobile }) => {
    test.skip(!!isMobile, "Desktop-only test");

    // Click About link in desktop nav
    await page.locator('nav ul a[href="#about"]').click();
    await page.waitForTimeout(1500);

    // About section should be near viewport top
    const aboutY = await page.locator("#about").evaluate((el) => {
      return el.getBoundingClientRect().top;
    });
    expect(aboutY).toBeLessThan(300);
  });
});

test.describe("Mobile Navigation", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.waitForSelector('[aria-label="Toggle menu"]', {
      state: "visible",
      timeout: 10000,
    });
    await page.waitForTimeout(1500);
  });

  test("hamburger menu opens and closes", async ({ page }) => {
    const hamburger = page.locator('[aria-label="Toggle menu"]');
    await hamburger.click();
    await page.waitForTimeout(600);

    // Mobile menu should be visible — check for the Order Online button
    await expect(page.locator("text=Order Online")).toBeVisible();

    // Close menu
    await hamburger.click();
    await page.waitForTimeout(600);
  });

  test("mobile menu links navigate to sections", async ({ page }) => {
    const hamburger = page.locator('[aria-label="Toggle menu"]');
    await hamburger.click();
    await page.waitForTimeout(600);

    // Click About in the fullscreen mobile overlay (has text-4xl class)
    const mobileOverlay = page.locator(".fixed.inset-0.z-40");
    await mobileOverlay.locator("a[href='#about']").click({ force: true });
    await page.waitForTimeout(1500);

    const aboutY = await page.locator("#about").evaluate((el) => {
      return el.getBoundingClientRect().top;
    });
    expect(aboutY).toBeLessThan(300);
  });

  test("mobile menu has Order and Reserve buttons", async ({ page }) => {
    await page.locator('[aria-label="Toggle menu"]').click();
    await page.waitForTimeout(600);
    await expect(page.locator("text=Order Online")).toBeVisible();
    await expect(page.locator("text=Reserve a Table")).toBeVisible();
  });
});
