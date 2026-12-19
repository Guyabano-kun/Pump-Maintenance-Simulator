import { describe, expect, it } from "vitest";
import { DiagnosticEngine } from "../src/core/diagnostic-engine";
import { BEARING_LUBRICATION_CASE } from "../src/scenarios/technician-bearing-lubrication";

describe("Technician diagnostic engine", () => {
  it("locks diagnostic checks until the isolation and inspection sequence is complete", () => {
    const engine = new DiagnosticEngine(BEARING_LUBRICATION_CASE);
    const result = engine.performCheck("oil-level", "ZERO_ENERGY_VERIFIED");
    expect(result.accepted).toBe(false);
    expect(engine.history).toHaveLength(0);
  });

  it("requires all mandatory checks before accepting a diagnosis", () => {
    const engine = new DiagnosticEngine(BEARING_LUBRICATION_CASE);
    expect(engine.performCheck("oil-level", "INSPECTED").accepted).toBe(true);
    expect(engine.submitDiagnosis("insufficient-lubrication", "INSPECTED").accepted).toBe(false);
    expect(engine.performCheck("bearing-temperature", "INSPECTED").accepted).toBe(true);
    expect(engine.performCheck("vibration", "INSPECTED").accepted).toBe(true);
    expect(engine.isDiagnosisReady).toBe(true);
  });

  it("requires a supported diagnosis before corrective action and rejects unsafe action", () => {
    const engine = new DiagnosticEngine(BEARING_LUBRICATION_CASE);
    for (const id of ["oil-level", "bearing-temperature", "vibration"]) {
      expect(engine.performCheck(id, "INSPECTED").accepted).toBe(true);
    }
    expect(engine.submitAction("top-up-and-restart", "INSPECTED").accepted).toBe(false);
    expect(engine.submitDiagnosis("coupling-misalignment", "INSPECTED").correct).toBe(false);
    expect(engine.submitDiagnosis("insufficient-lubrication", "INSPECTED").correct).toBe(true);
    const unsafe = engine.submitAction("top-up-and-restart", "INSPECTED");
    expect(unsafe.accepted).toBe(true);
    expect(unsafe.correct).toBe(false);
    expect(engine.completed).toBe(false);
    const correct = engine.submitAction("controlled-lubrication-correction", "INSPECTED");
    expect(correct.correct).toBe(true);
    expect(engine.completed).toBe(true);
  });

  it("resets evidence, diagnosis and completion state", () => {
    const engine = new DiagnosticEngine(BEARING_LUBRICATION_CASE);
    for (const id of ["oil-level", "bearing-temperature", "vibration"]) engine.performCheck(id, "INSPECTED");
    engine.submitDiagnosis("insufficient-lubrication", "INSPECTED");
    engine.submitAction("controlled-lubrication-correction", "INSPECTED");
    engine.reset();
    expect(engine.performedCheckIds).toHaveLength(0);
    expect(engine.history).toHaveLength(0);
    expect(engine.isDiagnosisConfirmed).toBe(false);
    expect(engine.completed).toBe(false);
  });
});
