import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("TaskFlow E2E", () => {
  test("passes accessibility scan and supports core task workflows", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Acme Cloud" })).toBeVisible();

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(accessibilityScanResults.violations).toEqual([]);

    // Switch to Nova Labs tenant and verify tenant isolation
    await page.getByLabel("Workspace").selectOption("ws-nova");
    await expect(page.getByRole("heading", { name: "Nova Labs" })).toBeVisible();
    await expect(page.getByText("Design tenant usage summary widgets")).toBeVisible();

    // Create a new task
    await page.getByRole("button", { name: "New task" }).click();
    await page.getByLabel("Title").fill("Add tenant webhook retries");
    await page.getByRole("button", { name: "Create task" }).click();
    await expect(page.getByText("Add tenant webhook retries")).toBeVisible();

    // Switch views
    await page.getByRole("button", { name: "List" }).click();
    await expect(page.getByRole("table")).toBeVisible();

    await page.getByRole("button", { name: "Design System" }).click();
    await expect(page.getByText("Color Tokens")).toBeVisible();
  });
});
