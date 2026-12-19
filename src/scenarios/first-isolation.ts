export const FIRST_ISOLATION_SCENARIO = {
  id: "WNC-TRN-001",
  revision: "0.1.0",
  level: "Training",
  title: "Safe preparation and external inspection",
  equipmentConfigurationId: "WNC-REP-001",
  initialState: "OPERATING",
  objective: "Place the representative pump in a verified safe state and complete an external inspection.",
  boundaries: [
    "This is a simulator learning sequence, not an approved site procedure.",
    "Actual isolation, LOTO, depressurisation, draining and zero-energy verification must follow site procedures.",
    "No opening or intrusive work is permitted until all safety gates are satisfied.",
    "No unit-specific torque, clearance or acceptance values are modelled."
  ]
} as const;