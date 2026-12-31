import { expect, test } from "@playwright/test";

test("searches once after typing stops", async ({ page }) => {
  const calls: string[] = [];
  page.on("request", (r) => { if (r.url().includes("/api/menu?")) calls.push(r.url()); });
  await page.goto("/");
  await page.getByRole("searchbox", { name: "Search food" }).pressSequentially("lime", { delay: 50 });
  await expect(page.getByRole("heading", { name: "Fresh lime soda" })).toBeVisible();
  expect(calls).toHaveLength(1);
  await page.getByRole("searchbox", { name: "Search food" }).fill("zzzz");
  await expect(page.getByText("No food matches")).toBeVisible();
});

test("prices a customised burger and keeps it after reload", async ({ page }) => {
  await page.goto("/");
  await page.locator("article").filter({ hasText: "Chicken burger" }).getByRole("button", { name: "Customize" }).click();
  const dialog = page.getByRole("dialog", { name: "Chicken burger" });
  for (const option of ["Large", "Extra cheese", "Garlic sauce"]) await dialog.getByLabel(option).check();
  await dialog.getByRole("button", { name: /^Add/ }).click();
  await page.reload();
  await page.getByRole("button", { name: "Cart (1)" }).click();
  await expect(page.locator("#cart")).toContainText("₹680.00");
  await page.getByRole("button", { name: "Increase quantity" }).click();
  await expect(page.locator("#cart")).toContainText("₹1,360.00");
});

test("does not scroll sideways", async ({ page }) => {
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});
