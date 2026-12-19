import type { ActionResult, DomainEvent, MaintenanceAction, MaintenanceState } from "./domain";

const TRANSITIONS: Record<MaintenanceAction, { from: MaintenanceState[]; to: MaintenanceState; message: string }> = {
  STOP_PUMP: { from: ["OPERATING"], to: "STOPPED", message: "Pump stopped. Energy and process isolation are still required." },
  ISOLATE_ELECTRICAL: { from: ["STOPPED"], to: "ELECTRICALLY_ISOLATED", message: "Electrical isolation recorded. Apply site LOTO and prove isolation." },
  ISOLATE_PROCESS: { from: ["ELECTRICALLY_ISOLATED"], to: "PROCESS_ISOLATED", message: "Process isolation recorded. Secure and verify all relevant suction, discharge, bypass and auxiliary connections per site procedure." },
  DEPRESSURISE: { from: ["PROCESS_ISOLATED"], to: "DEPRESSURISED", message: "Depressurisation recorded. Confirm pressure indication and safe venting." },
  DRAIN: { from: ["DEPRESSURISED"], to: "DRAINED", message: "Drain-down recorded. Confirm hazardous fluid is safely contained." },
  VERIFY_ZERO_ENERGY: { from: ["DRAINED"], to: "ZERO_ENERGY_VERIFIED", message: "Zero-energy verification recorded. Independently verify all energy sources and process boundaries before work." },
  OPEN_GUARD: { from: ["ZERO_ENERGY_VERIFIED", "OPENED"], to: "OPENED", message: "Guard access permitted after all simulator safety gates." },
  INSPECT_EXTERNAL: { from: ["ZERO_ENERGY_VERIFIED", "OPENED"], to: "INSPECTED", message: "External inspection recorded." }
};

export class EquipmentStateEngine {
  private current: MaintenanceState = "OPERATING";
  private readonly events: DomainEvent[] = [];

  get state(): MaintenanceState { return this.current; }
  get history(): readonly DomainEvent[] { return this.events; }

  execute(action: MaintenanceAction): ActionResult {
    const transition = TRANSITIONS[action];
    if (!transition.from.includes(this.current)) {
      return {
        accepted: false,
        state: this.current,
        message: `Rejected: ${action} is not permitted from state ${this.current}.`
      };
    }

    const from = this.current;
    this.current = transition.to;
    const event: DomainEvent = {
      id: `EVT-${String(this.events.length + 1).padStart(4, "0")}`,
      timestamp: new Date().toISOString(),
      action,
      from,
      to: this.current,
      message: transition.message
    };
    this.events.push(event);
    return { accepted: true, state: this.current, message: transition.message, event };
  }

  reset(): void {
    this.current = "OPERATING";
    this.events.length = 0;
  }
}