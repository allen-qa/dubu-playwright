import { test, expect } from "@playwright/test";

test.describe("Menu Section", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    // Wait for page loader
    await page.waitForSelector("nav", { state: "visible", timeout: 10000 });
    await page.waitForTimeout(2000);
    // Scroll to menu section to trigger lazy load
    await page.locator("#menu").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
  });

  test("menu section renders with heading", async ({ page }) => {
    await expect(page.locator("#menu")).toBeVisible();
    await expect(page.locator("#menu h2")).toContainText("Menu");
  });

  test("menu thumbnail grid displays images", async ({ page }) => {
    const thumbnails = page.locator('#menu img[alt^="Menu page"]');
    await expect(thumbnails.first()).toBeVisible();
    const count = await thumbnails.count();
    expect(count).toBe(7);
  });

  test("clicking thumbnail opens lightbox (desktop)", async ({ page, isMobile }) => {
    test.skip(!!isMobile, "Desktop-only — mobile uses View Full Menu button");

    // Click the parent button wrapping the first menu image
    await page.locator('#menu button:has(img[alt="Menu page 1"])').click();

    // Lightbox should open with page counter
    await expect(page.locator("text=Page 1 of 7")).toBeVisible({ timeout: 3000 });
  });

  test("lightbox close button works", async ({ page, isMobile }) => {
    test.skip(!!isMobile, "Desktop-only test");

    await page.locator('#menu button:has(img[alt="Menu page 1"])').click();
    await expect(page.locator("text=Page 1 of 7")).toBeVisible({ timeout: 3000 });

    // Close lightbox
    await page.locator('[aria-label="Close menu viewer"]').click();
    await page.waitForTimeout(500);
    await expect(page.locator("text=Page 1 of 7")).not.toBeVisible();
  });

  test("lightbox next/prev navigation", async ({ page, isMobile }) => {
    test.skip(!!isMobile, "Desktop-only test");

    await page.locator('#menu button:has(img[alt="Menu page 1"])').click();
    await expect(page.locator("text=Page 1 of 7")).toBeVisible({ timeout: 3000 });

    // Click next
    await page.locator('[aria-label="Next page"]').click();
    await expect(page.locator("text=Page 2 of 7")).toBeVisible();

    // Click prev
    await page.locator('[aria-label="Previous page"]').click();
    await expect(page.locator("text=Page 1 of 7")).toBeVisible();
  });

  test("lightbox keyboard navigation", async ({ page, isMobile }) => {
    test.skip(!!isMobile, "Desktop-only test");

    await page.locator('#menu button:has(img[alt="Menu page 1"])').click();
    await expect(page.locator("text=Page 1 of 7")).toBeVisible({ timeout: 3000 });

    // Arrow right
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("text=Page 2 of 7")).toBeVisible();

    // Arrow left
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator("text=Page 1 of 7")).toBeVisible();

    // Escape to close
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
    await expect(page.locator("text=Page 1 of 7")).not.toBeVisible();
  });
});

test.describe("Gallery Section", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    // Wait for page loader
    await page.waitForSelector("nav", { state: "visible", timeout: 10000 });
    await page.waitForTimeout(2000);
    // Scroll to gallery section to trigger lazy load
    await page.locator("#gallery").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
  });

  test("gallery section renders with heading", async ({ page }) => {
    await expect(page.locator("#gallery")).toBeVisible();
    await expect(page.locator("#gallery h2")).toContainText("Gallery");
  });

  test("gallery grid displays images", async ({ page }) => {
    const images = page.locator('#gallery img[alt^="Gallery photo"]');
    await expect(images.first()).toBeVisible();
    const count = await images.count();
    expect(count).toBe(15);
  });

  test("clicking gallery image opens lightbox", async ({ page }) => {
    // The gallery images are inside TiltCard divs — click the container
    const firstImage = page.locator('#gallery img[alt="Gallery photo 1"]');
    await firstImage.click({ force: true });

    // Lightbox should open with counter
    await expect(page.locator("text=1 / 15")).toBeVisible({ timeout: 3000 });
  });

  test("gallery lightbox close button works", async ({ page }) => {
    await page.locator('#gallery img[alt="Gallery photo 1"]').click({ force: true });
    await expect(page.locator("text=1 / 15")).toBeVisible({ timeout: 3000 });

    await page.locator('[aria-label="Close gallery"]').click();
    await page.waitForTimeout(500);
    await expect(page.locator("text=1 / 15")).not.toBeVisible();
  });

  test("gallery lightbox keyboard navigation", async ({ page, isMobile }) => {
    test.skip(!!isMobile, "Desktop keyboard test");

    await page.locator('#gallery img[alt="Gallery photo 1"]').click({ force: true });
    await expect(page.locator("text=1 / 15")).toBeVisible({ timeout: 3000 });

    await page.keyboard.press("ArrowRight");
    await expect(page.locator("text=2 / 15")).toBeVisible();

    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
    await expect(page.locator("text=2 / 15")).not.toBeVisible();
  });
});
