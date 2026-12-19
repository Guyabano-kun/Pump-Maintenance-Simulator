import { describe, expect, it } from "vitest";
import { DiagnosticEngine } from "../src/core/diagnostic-engine";
import { BEARING_LUBRICATION_CASE } from "../src/scenarios/technician-bearing-lubrication";
import { TECHNICIAN_CASES } from "../src/scenarios/technician-cases";

describe("Technician diagnostic engine", () => {
  it("keeps the Technician case catalog internally consistent", () => {
    expect(TECHNICIAN_CASES.map(item => item.id)).toEqual(["WNC-TEC-001", "WNC-TEC-002", "WNC-TEC-003"]);
    for (const item of TECHNICIAN_CASES) {
      expect(item.requiredCheckIds.every(id => item.checks.some(check => check.id === id))).toBe(true);
      expect(item.hypotheses.some(hypothesis => hypothesis.id === item.correctHypothesisId)).toBe(true);
      expect(item.actions.some(action => action.id === item.correctActionId)).toBe(true);
    }
  });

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

  it("does not treat a localised seal-area leak as proof of a specific internal seal failure", () => {
    const sealCase = TECHNICIAN_CASES.find(item => item.id === "WNC-TEC-003")!;
    expect(sealCase.configurationAssumptions.join(" ")).toContain("API seal-support plan are not defined");
    expect(sealCase.hypotheses.find(item => item.id === sealCase.correctHypothesisId)?.explanation).toContain("does not identify the internal failure mode");
    expect(sealCase.checks.find(item => item.id === "seal-support-review")?.required).toBe(false);
  });

  it("requires all seal-leakage evidence before diagnosis and controlled seal assessment", () => {
    const sealCase = TECHNICIAN_CASES.find(item => item.id === "WNC-TEC-003")!;
    const engine = new DiagnosticEngine(sealCase);
    expect(engine.performCheck("leak-origin", "INSPECTED").accepted).toBe(true);
    expect(engine.submitDiagnosis("seal-assembly-leakage", "INSPECTED").accepted).toBe(false);
    for (const id of ["operating-leak-history", "adjacent-joints"]) {
      expect(engine.performCheck(id, "INSPECTED").accepted).toBe(true);
    }
    expect(engine.submitDiagnosis("seal-assembly-leakage", "INSPECTED").correct).toBe(true);
    expect(engine.submitAction("tighten-gland", "INSPECTED").correct).toBe(false);
    expect(engine.completed).toBe(false);
    expect(engine.submitAction("controlled-seal-assessment", "INSPECTED").correct).toBe(true);
    expect(engine.completed).toBe(true);
  });
});
