import { test, expect } from "@playwright/test";

test("removes the startup message when the app loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#startup-message")).toHaveCount(0);
  await expect(page.locator("#root")).not.toBeEmpty();
});

test("shows recovery guidance when the app script cannot load", async ({ page }) => {
  await page.route("**/src/main.jsx", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("#startup-message")).toContainText(
    "update your browser or iPadOS",
  );
});

test("shows recovery guidance when JavaScript is disabled", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(process.env.TEST_URL || "http://localhost:5173");
  await expect(page.locator("#startup-message")).toContainText("enable JavaScript");
  await context.close();
});
