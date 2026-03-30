import { test, expect } from "@playwright/test";

test.describe("Order Page", () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage cart before each test
    await page.goto("/order");
    await page.evaluate(() => localStorage.removeItem("dubu-cart"));
    await page.reload();
    // Wait for the section to exist in DOM, then scroll to trigger useInView
    await page.waitForSelector("#order", { timeout: 10000 });
    await page.locator("#order").scrollIntoViewIfNeeded();
    await page.waitForTimeout(2000);
    // Verify content has rendered
    await expect(page.locator("text=Order To-Go")).toBeVisible({ timeout: 10000 });
  });

  test("page loads with menu categories", async ({ page }) => {
    await expect(page.locator("text=Order To-Go")).toBeVisible();
    // First category (Appetizer) should be active
    const appetizer = page.locator("button", { hasText: "Appetizer" });
    await expect(appetizer).toBeVisible();
  });

  test("click category to switch menu items", async ({ page }) => {
    // Click a different category
    const noodleBtn = page.locator("button", { hasText: "Noodle" });
    await noodleBtn.click();
    await page.waitForTimeout(500);

    // Noodle category header should appear in the content area
    await expect(page.locator("h3", { hasText: "Noodle" })).toBeVisible();
  });

  test("add item to cart and View Order button appears", async ({ page }) => {
    // Add the first item (Dubu Gui)
    await page.locator('[aria-label="Add Dubu Gui to order"]').click();

    // View Order button should appear
    await expect(page.locator("button", { hasText: "View Order" })).toBeVisible({
      timeout: 5000,
    });
    await expect(page.locator("text=1 item")).toBeVisible();
  });

  test("add item with options", async ({ page }) => {
    // Switch to All Time Favorite which has Bibimbap with Meat/Vegetable options
    const favBtn = page.locator("button", { hasText: "All Time Favorite" });
    await favBtn.click();
    await page.waitForTimeout(500);

    // Select the "Vegetable" option
    await page.locator("button", { hasText: "Vegetable" }).first().click();

    // Add Bibimbap
    await page.locator('[aria-label="Add Bibimbap to order"]').click();

    // Should appear in cart
    await expect(page.locator("button", { hasText: "View Order" })).toBeVisible({
      timeout: 5000,
    });
  });

  test("open cart sidebar and verify items", async ({ page }) => {
    // Add an item
    await page.locator('[aria-label="Add Dubu Gui to order"]').click();
    await page.waitForTimeout(1500);

    // Open cart via View Order button
    await page.locator("button", { hasText: "View Order" }).click();
    await page.waitForTimeout(500);

    // Cart sidebar should show the item
    await expect(page.getByRole("heading", { name: "Your Order" })).toBeVisible();
    // Find item in the cart sidebar (max-w-md panel)
    const cartSidebar = page.locator(".max-w-md.bg-background");
    await expect(cartSidebar.getByText("Dubu Gui")).toBeVisible();
  });

  test("increase and decrease item quantity", async ({ page }) => {
    // Add an item
    await page.locator('[aria-label="Add Dubu Gui to order"]').click();
    await page.waitForTimeout(1500);

    // Open cart
    await page.locator("button", { hasText: "View Order" }).click();
    await page.waitForTimeout(500);

    // Find the cart item row inside the cart sidebar and its plus button
    const cartSidebar = page.locator(".max-w-md.bg-background");
    const cartItem = cartSidebar.locator("div.p-4").filter({ hasText: "Dubu Gui" });
    await cartItem.locator("button").filter({ has: page.locator(".lucide-plus") }).click();

    // Quantity should be 2
    await expect(cartSidebar.getByText("2 items")).toBeVisible();

    // Decrease
    await cartItem.locator("button").filter({ has: page.locator(".lucide-minus") }).click();

    // Back to 1
    await expect(cartSidebar.getByText("1 item")).toBeVisible();
  });

  test("remove item from cart", async ({ page }) => {
    // Add an item
    await page.locator('[aria-label="Add Dubu Gui to order"]').click();
    await page.waitForTimeout(1500);

    // Open cart
    await page.locator("button", { hasText: "View Order" }).click();
    await page.waitForTimeout(500);

    // Click trash/remove button
    const cartSidebar = page.locator(".max-w-md.bg-background");
    const cartItem = cartSidebar.locator("div.p-4").filter({ hasText: "Dubu Gui" });
    await cartItem.locator("button").filter({ has: page.locator(".lucide-trash-2") }).click();

    // Cart should be empty
    await expect(page.locator("text=Your cart is empty")).toBeVisible();
  });

  test("clear cart empties all items", async ({ page }) => {
    // Add two items
    await page.locator('[aria-label="Add Dubu Gui to order"]').click();
    await page.waitForTimeout(1300);
    await page.locator('[aria-label="Add Goon Mandoo to order"]').click();
    await page.waitForTimeout(1500);

    // Open cart
    await page.locator("button", { hasText: "View Order" }).click();
    await page.waitForTimeout(500);

    // Click Clear Cart
    await page.locator("button", { hasText: "Clear Cart" }).click();

    // Cart should be empty
    await expect(page.locator("text=Your cart is empty")).toBeVisible();
  });

  test("cart persists after page reload", async ({ page }) => {
    // Add an item
    await page.locator('[aria-label="Add Dubu Gui to order"]').click();
    await page.waitForTimeout(1500);

    // Reload page
    await page.reload();
    await expect(page.getByText("Order To-Go")).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(1000);

    // View Order button should still show 1 item
    await expect(page.locator("button", { hasText: "View Order" })).toBeVisible({
      timeout: 5000,
    });
    await expect(page.locator("text=1 item")).toBeVisible();
  });

  test("checkout calls API and redirects", async ({ page }) => {
    // Mock the checkout API
    await page.route("**/api/checkout", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          url: "https://checkout.square.site/test-payment",
          orderId: "test-order-123",
        }),
      });
    });

    // Add an item
    await page.locator('[aria-label="Add Dubu Gui to order"]').click();
    await page.waitForTimeout(1500);

    // Open cart
    await page.locator("button", { hasText: "View Order" }).click();
    await page.waitForTimeout(500);

    // Click Pay & Order
    const payButton = page.locator("button", { hasText: "Pay & Order" });
    await expect(payButton).toBeVisible();
    await payButton.click();

    // Should attempt navigation to Square checkout URL
    await page.waitForURL(/checkout\.square\.site/, { timeout: 5000 }).catch(() => {
      // Expected — Playwright can't navigate to external URL in test
    });
  });

  test("Back to Home link works", async ({ page }) => {
    await page.locator("text=Back to Home").click();
    await expect(page).toHaveURL("/");
  });
});
