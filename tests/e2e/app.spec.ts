import { expect, test } from "@playwright/test";

test("renders the workspace shell", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Application tracking workspace" })).toBeVisible();
  await expect(page.getByRole("form", { name: "Create application" })).toBeVisible();
});
