import { describe, expect, it } from "vitest";
import { DiagnosticEngine } from "../src/core/diagnostic-engine";
import { EquipmentStateEngine } from "../src/core/state-engine";
import { ScoringEngine } from "../src/core/scoring-engine";
import { BEARING_LUBRICATION_CASE } from "../src/scenarios/technician-bearing-lubrication";

const isolationActions = [
  "STOP_PUMP",
  "ISOLATE_ELECTRICAL",
  "ISOLATE_PROCESS",
  "DEPRESSURISE",
  "DRAIN",
  "VERIFY_ZERO_ENERGY",
  "OPEN_GUARD",
  "INSPECT_EXTERNAL"
] as const;

function completeIsolation(): EquipmentStateEngine {
  const engine = new EquipmentStateEngine();
  for (const action of isolationActions) {
    const result = engine.execute(action);
    expect(result.accepted).toBe(true);
  }
  return engine;
}

function completeDiagnosis(firstHypothesis = "insufficient-lubrication") {
  const engine = new DiagnosticEngine(BEARING_LUBRICATION_CASE);
  for (const id of ["oil-level", "bearing-temperature", "vibration"]) {
    engine.performCheck(id, "INSPECTED");
  }
  engine.submitDiagnosis(firstHypothesis, "INSPECTED");
  if (firstHypothesis !== "insufficient-lubrication") {
    engine.submitDiagnosis("insufficient-lubrication", "INSPECTED");
  }
  engine.submitAction("controlled-lubrication-correction", "INSPECTED");
  return engine;
}

describe("ScoringEngine", () => {
  const scorer = new ScoringEngine();

  it("awards 100 points when the prescribed sequence, mandatory evidence and first decisions are correct", () => {
    const maintenance = completeIsolation();
    const diagnostics = completeDiagnosis();
    const score = scorer.assess(BEARING_LUBRICATION_CASE, maintenance.history, diagnostics.history, maintenance.state);

    expect(score.total).toBe(100);
    expect(score.rating).toBe("EXCELLENT");
    expect(score.criteria.map(item => item.earned)).toEqual([30, 30, 20, 20]);
  });

  it("does not allow a later correct diagnosis to erase an incorrect first diagnosis", () => {
    const maintenance = completeIsolation();
    const diagnostics = completeDiagnosis("coupling-misalignment");
    const score = scorer.assess(BEARING_LUBRICATION_CASE, maintenance.history, diagnostics.history, maintenance.state);

    expect(score.total).toBe(80);
    expect(score.criteria.find(item => item.id === "diagnostic-accuracy")?.earned).toBe(0);
    expect(score.criteria.find(item => item.id === "action-selection")?.earned).toBe(20);
  });

  it("scores mandatory evidence proportionally and does not treat optional checks as mandatory", () => {
    const maintenance = completeIsolation();
    const diagnostics = new DiagnosticEngine(BEARING_LUBRICATION_CASE);
    diagnostics.performCheck("oil-level", "INSPECTED");
    const score = scorer.assess(BEARING_LUBRICATION_CASE, maintenance.history, diagnostics.history, maintenance.state);

    expect(score.criteria.find(item => item.id === "evidence-completeness")?.earned).toBe(10);
    expect(score.total).toBe(40);
  });

  it("withholds sequence-compliance points when maintenance history is incomplete or out of order", () => {
    const maintenance = completeIsolation();
    const tamperedHistory = [...maintenance.history].reverse();
    const diagnostics = completeDiagnosis();
    const score = scorer.assess(BEARING_LUBRICATION_CASE, tamperedHistory, diagnostics.history, maintenance.state);

    expect(score.criteria.find(item => item.id === "safety-sequence")?.earned).toBe(0);
    expect(score.total).toBe(70);
  });

  it("does not award action points when the first action is incorrect", () => {
    const maintenance = completeIsolation();
    const diagnostics = new DiagnosticEngine(BEARING_LUBRICATION_CASE);
    for (const id of ["oil-level", "bearing-temperature", "vibration"]) diagnostics.performCheck(id, "INSPECTED");
    diagnostics.submitDiagnosis("insufficient-lubrication", "INSPECTED");
    diagnostics.submitAction("top-up-and-restart", "INSPECTED");
    diagnostics.submitAction("controlled-lubrication-correction", "INSPECTED");
    const score = scorer.assess(BEARING_LUBRICATION_CASE, maintenance.history, diagnostics.history, maintenance.state);

    expect(score.criteria.find(item => item.id === "action-selection")?.earned).toBe(0);
    expect(score.total).toBe(80);
  });
});
