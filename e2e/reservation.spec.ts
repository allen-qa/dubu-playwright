import { test, expect } from "@playwright/test";

test.describe("Reservation Page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/reservation");
    await page.waitForSelector("form", { state: "visible" });
  });

  test("all form fields render", async ({ page }) => {
    await expect(page.locator("#name")).toBeVisible();
    await expect(page.locator("#email")).toBeVisible();
    await expect(page.locator("#phone")).toBeVisible();
    await expect(page.locator("#date")).toBeVisible();
    await expect(page.locator("#time")).toBeVisible();
    await expect(page.locator("#partySize")).toBeVisible();
    await expect(page.locator("#specialRequests")).toBeVisible();
  });

  test("phone input auto-formats to (XXX) XXX-XXXX", async ({ page }) => {
    await page.locator("#phone").fill("2155551234");
    await expect(page.locator("#phone")).toHaveValue("(215) 555-1234");
  });

  test("date input has min set to today", async ({ page }) => {
    const today = new Date().toISOString().split("T")[0];
    const minDate = await page.locator("#date").getAttribute("min");
    expect(minDate).toBe(today);
  });

  test("time select has correct options", async ({ page }) => {
    const options = await page.locator("#time option").allTextContents();
    expect(options).toContain("11:00 AM");
    expect(options).toContain("6:30 PM");
    expect(options).toContain("9:00 PM");
  });

  test("party size select has correct options", async ({ page }) => {
    const options = await page.locator("#partySize option").allTextContents();
    expect(options).toContain("1 Guest");
    expect(options).toContain("4 Guests");
    expect(options).toContain("8+ Guests");
  });

  test("required field validation prevents empty submission", async ({ page }) => {
    // Try to submit empty form
    await page.locator('button[type="submit"]').click();

    // Should still be on the form (not showing confirmation)
    await expect(page.locator("form")).toBeVisible();
    await expect(page.locator("text=Reservation Confirmed")).not.toBeVisible();
  });

  test("successful submission shows confirmation", async ({ page }) => {
    // Mock the reservation API
    await page.route("**/api/reservation", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true }),
      });
    });

    // Fill out the form
    await page.locator("#name").fill("John Doe");
    await page.locator("#email").fill("john@example.com");
    await page.locator("#phone").fill("2155551234");
    await page.locator("#date").fill("2026-12-25");
    await page.locator("#time").selectOption("6:30 PM");
    await page.locator("#partySize").selectOption("4");
    await page.locator("#specialRequests").fill("Window seat please");

    // Submit
    await page.locator('button[type="submit"]').click();

    // Confirmation screen should appear
    await expect(page.locator("text=Reservation Confirmed")).toBeVisible({ timeout: 5000 });
    await expect(page.locator("text=John Doe")).toBeVisible();
    await expect(page.locator("text=john@example.com")).toBeVisible();
    await expect(page.locator("text=6:30 PM")).toBeVisible();
    await expect(page.locator("text=4 Guests")).toBeVisible();
  });

  test("New Reservation button resets form", async ({ page }) => {
    // Mock API
    await page.route("**/api/reservation", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true }),
      });
    });

    // Fill and submit
    await page.locator("#name").fill("Jane Smith");
    await page.locator("#email").fill("jane@example.com");
    await page.locator("#phone").fill("2155559999");
    await page.locator("#date").fill("2026-12-31");
    await page.locator("#time").selectOption("7:00 PM");
    await page.locator("#partySize").selectOption("2");
    await page.locator('button[type="submit"]').click();

    await expect(page.locator("text=Reservation Confirmed")).toBeVisible({ timeout: 5000 });

    // Click New Reservation
    await page.locator("text=New Reservation").click();

    // Form should be back with empty fields
    await expect(page.locator("form")).toBeVisible();
    await expect(page.locator("#name")).toHaveValue("");
    await expect(page.locator("#email")).toHaveValue("");
    await expect(page.locator("#phone")).toHaveValue("");
  });

  test("API error displays error message", async ({ page }) => {
    // Mock API failure
    await page.route("**/api/reservation", async (route) => {
      await route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ error: "Server error" }),
      });
    });

    // Fill and submit
    await page.locator("#name").fill("Test User");
    await page.locator("#email").fill("test@example.com");
    await page.locator("#phone").fill("2155550000");
    await page.locator("#date").fill("2026-12-25");
    await page.locator("#time").selectOption("5:00 PM");
    await page.locator("#partySize").selectOption("3");
    await page.locator('button[type="submit"]').click();

    // Error message should appear
    await expect(page.locator("text=Server error")).toBeVisible({ timeout: 5000 });
  });

  test("Back to Home link navigates to homepage", async ({ page }) => {
    await page.locator("text=Back to Home").click();
    await expect(page).toHaveURL("/");
  });
});
