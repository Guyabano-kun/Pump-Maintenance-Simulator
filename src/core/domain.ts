export type EvidenceClass = "OEM_CONFIRMED" | "SIMULATOR_ASSUMPTION" | "UNKNOWN" | "SIMULATOR_ONLY";

export type ComponentId =
  | "barrel" | "suction-nozzle" | "discharge-nozzle" | "cartridge"
  | "shaft" | "impeller-stack" | "bearing-housing" | "mechanical-seal"
  | "coupling" | "motor";

export interface EquipmentComponent {
  id: ComponentId;
  name: string;
  description: string;
  evidence: EvidenceClass;
  removable: boolean;
}

export interface EquipmentConfiguration {
  id: string;
  family: string;
  pumpType: string;
  status: "representative_training_configuration";
  unitTag: null;
  stageCount: null;
  components: EquipmentComponent[];
}

export type MaintenanceState =
  | "OPERATING"
  | "STOPPED"
  | "ELECTRICALLY_ISOLATED"
  | "PROCESS_ISOLATED"
  | "DEPRESSURISED"
  | "DRAINED"
  | "ZERO_ENERGY_VERIFIED"
  | "OPENED"
  | "INSPECTED"
  | "ASSEMBLED"
  | "READY_FOR_COMMISSIONING";

export type MaintenanceAction =
  | "STOP_PUMP"
  | "ISOLATE_ELECTRICAL"
  | "ISOLATE_PROCESS"
  | "DEPRESSURISE"
  | "DRAIN"
  | "VERIFY_ZERO_ENERGY"
  | "OPEN_GUARD"
  | "INSPECT_EXTERNAL";

export interface DomainEvent {
  id: string;
  timestamp: string;
  action: MaintenanceAction;
  from: MaintenanceState;
  to: MaintenanceState;
  message: string;
}

export interface ActionResult {
  accepted: boolean;
  state: MaintenanceState;
  message: string;
  event?: DomainEvent;
}

export const REPRESENTATIVE_WNC: EquipmentConfiguration = {
  id: "WNC-REP-001",
  family: "Flowserve Worthington WNC",
  pumpType: "API 610 BB5 — multistage diffuser barrel pump",
  status: "representative_training_configuration",
  unitTag: null,
  stageCount: null,
  components: [
    { id: "barrel", name: "Barrel / pressure casing", description: "Outer pressure-containing casing. Geometry is representative.", evidence: "OEM_CONFIRMED", removable: false },
    { id: "suction-nozzle", name: "Suction nozzle", description: "Integrated casing nozzle; orientation is illustrative.", evidence: "OEM_CONFIRMED", removable: false },
    { id: "discharge-nozzle", name: "Discharge nozzle", description: "Integrated casing nozzle; orientation is illustrative.", evidence: "OEM_CONFIRMED", removable: false },
    { id: "cartridge", name: "Cartridge assembly", description: "Representative removable pumping element assembly.", evidence: "OEM_CONFIRMED", removable: true },
    { id: "shaft", name: "Rotor shaft", description: "Simplified shaft representation; no dimensional data.", evidence: "SIMULATOR_ASSUMPTION", removable: true },
    { id: "impeller-stack", name: "Impeller / diffuser stack", description: "Stage count and internal geometry are not unit-specific.", evidence: "SIMULATOR_ASSUMPTION", removable: true },
    { id: "bearing-housing", name: "Bearing housing", description: "Bearing arrangement is not selected for this representative model.", evidence: "UNKNOWN", removable: true },
    { id: "mechanical-seal", name: "Mechanical seal", description: "Seal type and API plan are not defined.", evidence: "UNKNOWN", removable: true },
    { id: "coupling", name: "Coupling", description: "Generic coupling representation.", evidence: "SIMULATOR_ASSUMPTION", removable: true },
    { id: "motor", name: "Driver / motor", description: "Generic electric driver representation.", evidence: "SIMULATOR_ASSUMPTION", removable: false }
  ]
};