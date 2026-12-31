import { expect, test } from "@playwright/test";

const id = "0".repeat(24);
const protectedRoutes: [string, string][] = [
  ["GET", "/api/kitchen/orders"], ["GET", "/api/admin/orders"], ["GET", "/api/admin/reports"], ["GET", "/api/admin/staff"],
  ["POST", "/api/counter/orders"], ["PATCH", `/api/counter/orders/${id}`], ["POST", "/api/counter/lookup"], ["POST", "/api/counter/confirm"],
  ["PATCH", `/api/kitchen/orders/${id}`], ["POST", `/api/orders/${id}/complete`], ["POST", "/api/admin/menu"], ["PATCH", "/api/admin/menu/x"],
  ["POST", "/api/admin/categories"], ["POST", "/api/admin/customizations"], ["POST", "/api/admin/staff"], ["POST", "/api/admin/promos"],
  ["POST", `/api/admin/orders/${id}/cancel`], ["DELETE", "/api/admin/menu/x/image"],
];

test("refuses staff routes without a sign-in", async ({ request }) => {
  for (const [method, url] of protectedRoutes) {
    const res = await request.fetch(url, { method, data: method === "GET" ? undefined : {} });
    expect(res.status(), `${method} ${url}`).toBe(401);
  }
});

test("shows only a sign-in form on staff pages", async ({ page }) => {
  for (const url of ["/cashier", "/kitchen", "/manager", "/manager/staff", "/manager/reports"]) {
    await page.goto(url);
    await expect(page.getByRole("heading", { name: "Staff sign in" })).toBeVisible();
  }
});

test("sends protective headers", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
});
