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

/**
 * Exercise the real first-person approach flow. The initial player position is
 * in the left access aisle; the pump plinth is a collision boundary, so the
 * player approaches its task marker from the aisle rather than walking through it.
 */
async function approachPumpAndAccept(page: import("@playwright/test").Page): Promise<void> {
  const canvas = page.locator("#viewer canvas");
  await expect(canvas).toBeVisible();

  await page.evaluate(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", code: "ArrowRight", bubbles: true })));
  await expect.poll(() => page.locator("#viewer").getAttribute("data-player-x")).not.toBe("-8.50");
  await page.waitForTimeout(3600);
  await page.evaluate(() => window.dispatchEvent(new KeyboardEvent("keyup", { key: "ArrowRight", code: "ArrowRight", bubbles: true })));

  await page.evaluate(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", code: "ArrowUp", bubbles: true })));
  await page.waitForTimeout(900);
  await page.evaluate(() => window.dispatchEvent(new KeyboardEvent("keyup", { key: "ArrowUp", code: "ArrowUp", bubbles: true })));

  console.log("Player position after approach:", await page.locator("#viewer").evaluate(el => ({ x: el.getAttribute("data-player-x"), z: el.getAttribute("data-player-z"), keys: el.getAttribute("data-player-keys") })));
  await expect(page.locator("#task-dialog")).toBeVisible({ timeout: 10000 });
  await page.getByRole("button", { name: "Да, принять задание" }).click();
  await expect(page.locator("#task-choice-list [data-choice='STOP_PUMP']")).toBeVisible();
}

async function completeIsolation(page: import("@playwright/test").Page): Promise<void> {
  for (const [action, expectedState] of isolationActions) {
    const choice = page.locator(`#task-choice-list [data-choice="${action}"]`);
    await expect(choice).toBeVisible();
    await choice.click();
    await expect(page.locator("#state-label")).toHaveText(expectedState);
  }
}

async function completeDiagnosticCase(
  page: import("@playwright/test").Page,
  checks: string[],
  hypothesis: string,
  hypothesisFeedback: string,
  action: string
): Promise<void> {
  await expect(page.locator("#diagnostics")).toBeVisible();
  for (const check of checks) {
    await page.locator(`[data-check="${check}"]`).click();
  }
  await page.locator(`[data-hypothesis="${hypothesis}"]`).click();
  await expect(page.locator("#diagnostic-feedback")).toContainText(hypothesisFeedback);
  await expect(page.locator("#diagnostic-actions-section")).toBeVisible();
  await page.locator(`[data-action-choice="${action}"]`).click();
  await expect(page.locator("#diagnostic-feedback")).toContainText("Technician case completed");
}

test("first-person simulator completes isolation and lubrication diagnostic", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Симулятор обслуживания насосов" })).toBeVisible();
  await expect(page.locator("#viewer canvas")).toBeVisible();
  await expect(page.locator("#state-label")).toHaveText("OPERATING");
  await expect(page.locator("#tasks .task")).toHaveCount(8);

  await approachPumpAndAccept(page);
  await completeIsolation(page);
  await completeDiagnosticCase(
    page,
    ["oil-level", "bearing-temperature", "vibration"],
    "insufficient-lubrication",
    "low indicated oil level",
    "controlled-lubrication-correction"
  );

  await expect(page.locator("#assessment-scorecard")).toBeVisible();
  await expect(page.locator("#assessment-scorecard .score-total strong")).toHaveText("100");
  await expect(page.locator("#assessment-scorecard")).toContainText("EXCELLENT");
  await expect(page.locator("#diagnostic-log .event")).toHaveCount(5);
  expect(pageErrors).toEqual([]);
});

test("technician can select and complete the coupling-misalignment case", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  await page.goto("/");
  await page.locator("#case-select").selectOption("WNC-TEC-002");
  await expect(page.locator("#condition-report-content")).toContainText("Elevated vibration with coupling alignment deviation");

  await approachPumpAndAccept(page);
  await completeIsolation(page);
  await completeDiagnosticCase(
    page,
    ["laser-alignment", "vibration", "bearing-temperature"],
    "coupling-misalignment",
    "alignment check is outside",
    "controlled-alignment-correction"
  );

  await expect(page.locator("#diagnostic-log .event")).toHaveCount(5);
  expect(pageErrors).toEqual([]);
});

test("technician can complete the mechanical-seal leakage assessment case", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  await page.goto("/");
  await page.locator("#case-select").selectOption("WNC-TEC-003");
  await expect(page.locator("#condition-report-content")).toContainText("External leakage localised to the mechanical-seal area");

  await approachPumpAndAccept(page);
  await completeIsolation(page);
  await completeDiagnosticCase(
    page,
    ["leak-origin", "operating-leak-history", "adjacent-joints"],
    "seal-assembly-leakage",
    "does not identify the internal failure mode",
    "controlled-seal-assessment"
  );

  await expect(page.locator("#diagnostic-log .event")).toHaveCount(5);
  expect(pageErrors).toEqual([]);
});
