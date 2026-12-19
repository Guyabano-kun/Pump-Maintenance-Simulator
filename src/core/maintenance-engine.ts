import type { MaintenanceAction, MaintenanceState } from "./domain";

export interface MaintenanceTask {
  id: string;
  title: string;
  action: MaintenanceAction;
  instruction: string;
  critical: boolean;
}

export const ISOLATION_TASKS: MaintenanceTask[] = [
  { id: "T01", title: "Stop the pump", action: "STOP_PUMP", instruction: "Stop the unit using the approved operating procedure.", critical: true },
  { id: "T02", title: "Electrical isolation", action: "ISOLATE_ELECTRICAL", instruction: "Isolate the driver, apply site LOTO and prove electrical isolation.", critical: true },
  { id: "T03", title: "Process isolation", action: "ISOLATE_PROCESS", instruction: "Isolate and secure relevant suction, discharge, bypass and auxiliary process connections in accordance with site procedures.", critical: true },
  { id: "T04", title: "Depressurise", action: "DEPRESSURISE", instruction: "Depressurise using the approved site procedure and verify pressure is relieved.", critical: true },
  { id: "T05", title: "Drain the pump", action: "DRAIN", instruction: "Drain and contain process fluid using the approved hazardous-fluid controls.", critical: true },
  { id: "T06", title: "Verify zero energy", action: "VERIFY_ZERO_ENERGY", instruction: "Verify all relevant electrical, mechanical, hydraulic and process energy sources are isolated, discharged and safe.", critical: true },
  { id: "T07", title: "Open access guard", action: "OPEN_GUARD", instruction: "Open the guard only after all safety gates are satisfied.", critical: true },
  { id: "T08", title: "External inspection", action: "INSPECT_EXTERNAL", instruction: "Inspect for leakage, corrosion, damage, looseness and abnormal condition.", critical: false }
];

export function nextTask(state: MaintenanceState): MaintenanceTask | undefined {
  const order: MaintenanceAction[] = ["STOP_PUMP", "ISOLATE_ELECTRICAL", "ISOLATE_PROCESS", "DEPRESSURISE", "DRAIN", "VERIFY_ZERO_ENERGY", "OPEN_GUARD", "INSPECT_EXTERNAL"];
  const states: MaintenanceState[] = ["STOPPED", "ELECTRICALLY_ISOLATED", "PROCESS_ISOLATED", "DEPRESSURISED", "DRAINED", "ZERO_ENERGY_VERIFIED", "OPENED", "INSPECTED"];
  const completed = states.indexOf(state);
  return ISOLATION_TASKS.find((task, index) => index > completed);
}