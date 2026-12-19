import { describe, expect, it } from "vitest";
import { EquipmentStateEngine } from "../src/core/state-engine";

describe("EquipmentStateEngine safety sequence", () => {
  it("rejects opening access before zero-energy verification", () => {
    const engine = new EquipmentStateEngine();
    const result = engine.execute("OPEN_GUARD");
    expect(result.accepted).toBe(false);
    expect(engine.state).toBe("OPERATING");
    expect(engine.history).toHaveLength(0);
  });

  it("accepts the ordered electrical and process isolation sequence", () => {
    const engine = new EquipmentStateEngine();
    for (const action of ["STOP_PUMP", "ISOLATE_ELECTRICAL", "ISOLATE_PROCESS", "DEPRESSURISE", "DRAIN", "VERIFY_ZERO_ENERGY"] as const) {
      expect(engine.execute(action).accepted).toBe(true);
    }
    expect(engine.state).toBe("ZERO_ENERGY_VERIFIED");
    expect(engine.execute("OPEN_GUARD").accepted).toBe(true);
  });

  it("does not allow depressurisation before process isolation", () => {
    const engine = new EquipmentStateEngine();
    engine.execute("STOP_PUMP");
    engine.execute("ISOLATE_ELECTRICAL");
    expect(engine.execute("DEPRESSURISE").accepted).toBe(false);
    expect(engine.state).toBe("ELECTRICALLY_ISOLATED");
  });
});