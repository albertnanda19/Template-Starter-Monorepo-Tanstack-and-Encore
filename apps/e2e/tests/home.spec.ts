import { test, expect } from "@playwright/test";

test("homepage should load successfully", async ({ page }) => {
  const response = await page.goto("/");

  // Verify page loads with status 200
  expect(response?.status()).toBe(200);
});

test("homepage should have a non-empty title", async ({ page }) => {
  await page.goto("/");

  const title = await page.title();
  expect(title).toBeTruthy();
  expect(title.length).toBeGreaterThan(0);
});
