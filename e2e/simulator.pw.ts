import { expect, test } from "@playwright/test";

const isolationActions = [
  ["STOP_PUMP", "STOPPED"],
  ["ISOLATE_ELECTRICAL", "ELECTRICALLY ISOLATED"],
  ["ISOLATE_PROCESS", "PROCESS ISOLATED"],
  ["DEPRESSURISE", "DEPRESSURISED"],
  ["DRAIN", "DRAINED"],
  ["VERIFY_ZERO_ENERGY", "ZERO ENERGY VERIFIED"],
  ["OPEN_GUARD", "OPENED"],
  ["INSPECT_EXTERNAL", "INSPECTED"]
] as const;

async function completeIsolation(page: import("@playwright/test").Page): Promise<void> {
  for (const [action, expectedState] of isolationActions) {
    await page.locator(`[data-action="${action}"]`).click();
    await expect(page.locator("#state-label")).toHaveText(expectedState);
  }
}

test("browser runs the 3D simulator, isolation sequence and lubrication diagnostic case", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "WNC Pump Simulator" })).toBeVisible();
  await expect(page.locator("#viewer canvas")).toBeVisible();
  await expect(page.locator("#state-label")).toHaveText("OPERATING");
  await expect(page.locator("#tasks .task")).toHaveCount(8);
  await completeIsolation(page);

  await expect(page.locator("#diagnostics")).toBeVisible();
  for (const check of ["oil-level", "bearing-temperature", "vibration"]) {
    await page.locator(`[data-check="${check}"]`).click();
  }
  await expect(page.locator("#diagnostic-hypotheses")).not.toContainText("The low indicated oil level");
  await page.locator('[data-hypothesis="insufficient-lubrication"]').click();
  await expect(page.locator("#diagnostic-feedback")).toContainText("low indicated oil level");
  await expect(page.locator("#diagnostic-actions-section")).toBeVisible();
  await page.locator('[data-action-choice="controlled-lubrication-correction"]').click();
  await expect(page.locator("#diagnostic-feedback")).toContainText("Technician case completed");
  await expect(page.locator("#assessment-scorecard")).toBeVisible();
  await expect(page.locator("#assessment-scorecard .score-total strong")).toHaveText("100");
  await expect(page.locator("#assessment-scorecard")).toContainText("EXCELLENT");
  await expect(page.locator("#diagnostic-log .event")).toHaveCount(5);
  expect(pageErrors).toEqual([]);
});

test("Technician can select and complete the coupling-misalignment case", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  await page.goto("/");
  await page.locator("#case-select").selectOption("WNC-TEC-002");
  await expect(page.locator("#condition-report-content")).toContainText("Elevated vibration with coupling alignment deviation");
  await completeIsolation(page);

  for (const check of ["laser-alignment", "vibration", "bearing-temperature"]) {
    await page.locator(`[data-check="${check}"]`).click();
  }
  await expect(page.locator("#diagnostic-hypotheses")).not.toContainText("The simulated alignment check");
  await page.locator('[data-hypothesis="coupling-misalignment"]').click();
  await expect(page.locator("#diagnostic-feedback")).toContainText("alignment check is outside");
  await page.locator('[data-action-choice="controlled-alignment-correction"]').click();
  await expect(page.locator("#diagnostic-feedback")).toContainText("Technician case completed");
  await expect(page.locator("#diagnostic-log .event")).toHaveCount(5);
  expect(pageErrors).toEqual([]);
});


test("Technician can complete the mechanical-seal leakage assessment case", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  await page.goto("/");
  await page.locator("#case-select").selectOption("WNC-TEC-003");
  await expect(page.locator("#condition-report-content")).toContainText("External leakage localised to the mechanical-seal area");
  await completeIsolation(page);

  for (const check of ["leak-origin", "operating-leak-history", "adjacent-joints"]) {
    await page.locator(`[data-check="${check}"]`).click();
  }
  await expect(page.locator("#diagnostic-hypotheses")).not.toContainText("The observed leakage is localised");
  await page.locator('[data-hypothesis="seal-assembly-leakage"]').click();
  await expect(page.locator("#diagnostic-feedback")).toContainText("does not identify the internal failure mode");
  await page.locator('[data-action-choice="controlled-seal-assessment"]').click();
  await expect(page.locator("#diagnostic-feedback")).toContainText("Technician case completed");
  await expect(page.locator("#diagnostic-log .event")).toHaveCount(5);
  expect(pageErrors).toEqual([]);
});
