import { expect, test } from "@playwright/test";

test("browser starts the 3D simulator and completes the isolation scenario", async ({ page }) => {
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

  await expect(page.locator("#event-log .event")).toHaveCount(8);
  expect(pageErrors).toEqual([]);
});
