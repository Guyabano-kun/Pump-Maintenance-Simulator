import { expect, test } from "@playwright/test";

test("browser runs the 3D simulator, isolation sequence and Technician diagnostic case", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "WNC Pump Simulator" })).toBeVisible();
  await expect(page.locator("#viewer canvas")).toBeVisible();
  await expect(page.locator("#state-label")).toHaveText("OPERATING");
  await expect(page.locator("#tasks .task")).toHaveCount(8);

  const actions = [
    ["STOP_PUMP", "STOPPED"],
    ["ISOLATE_ELECTRICAL", "ELECTRICALLY ISOLATED"],
    ["ISOLATE_PROCESS", "PROCESS ISOLATED"],
    ["DEPRESSURISE", "DEPRESSURISED"],
    ["DRAIN", "DRAINED"],
    ["VERIFY_ZERO_ENERGY", "ZERO ENERGY VERIFIED"],
    ["OPEN_GUARD", "OPENED"],
    ["INSPECT_EXTERNAL", "INSPECTED"]
  ] as const;

  for (const [action, expectedState] of actions) {
    await page.locator(`[data-action="${action}"]`).click();
    await expect(page.locator("#state-label")).toHaveText(expectedState);
  }

  await expect(page.locator("#diagnostics")).toBeVisible();
  for (const check of ["oil-level", "bearing-temperature", "vibration"]) {
    await page.locator(`[data-check="${check}"]`).click();
  }
  await page.locator('[data-hypothesis="insufficient-lubrication"]').click();
  await expect(page.locator("#diagnostic-actions-section")).toBeVisible();
  await page.locator('[data-action-choice="controlled-lubrication-correction"]').click();
  await expect(page.locator("#diagnostic-feedback")).toContainText("Technician case completed");
  await expect(page.locator("#diagnostic-log .event")).toHaveCount(5);
  expect(pageErrors).toEqual([]);
});
