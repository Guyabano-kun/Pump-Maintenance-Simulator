import type { DiagnosticCaseDefinition } from "../core/diagnostic-engine";

export const BEARING_LUBRICATION_CASE: DiagnosticCaseDefinition = {
  id: "WNC-TEC-001",
  revision: "0.2.1",
  level: "Technician",
  title: "Elevated bearing temperature and vibration",
  equipmentConfigurationId: "WNC-REP-001",
  conditionReport: [
    "Before shutdown, the bearing-housing temperature trend increased relative to its own operating baseline.",
    "Overall vibration at the bearing housing also increased relative to baseline.",
    "No numerical OEM acceptance limits are supplied or implied in this scenario."
  ],
  configurationAssumptions: [
    "For this scenario only, the representative pump is configured with an oil-lubricated bearing housing and a visible oil-level indicator.",
    "This is a scenario-specific simulator assumption, not confirmation of the bearing or lubrication arrangement on any particular WNC pump.",
    "The underlying reason for the low oil level is not established by the available evidence and must be investigated."
  ],
  requiredCheckIds: ["oil-level", "bearing-temperature", "vibration"],
  checks: [
    {
      id: "oil-level",
      title: "Inspect bearing-housing oil level",
      tool: "Visual inspection / sight glass",
      instruction: "Check the indicated oil level against the scenario reference band. Do not add lubricant yet.",
      observation: "Oil level is below the scenario reference band.",
      required: true,
      evidenceClass: "SIMULATOR_ONLY"
    },
    {
      id: "bearing-temperature",
      title: "Check bearing-housing temperature",
      tool: "Infrared thermometer — recorded pre-shutdown reading",
      instruction: "Review the temperature reading captured immediately before shutdown. Do not infer operating temperature from a cooled, isolated unit.",
      observation: "Bearing-housing temperature is elevated relative to the recorded baseline.",
      required: true,
      evidenceClass: "SIMULATOR_ONLY"
    },
    {
      id: "vibration",
      title: "Check bearing-housing vibration",
      tool: "Portable vibration meter",
      instruction: "Compare the overall vibration indication with the unit's recorded baseline. No absolute acceptance limit is used.",
      observation: "Overall vibration is elevated relative to the recorded baseline.",
      required: true,
      evidenceClass: "SIMULATOR_ONLY"
    },
    {
      id: "external-leakage",
      title: "Inspect for external lubricant leakage",
      tool: "Inspection light",
      instruction: "Inspect the visible bearing-housing surfaces and nearby joints for evidence of lubricant loss.",
      observation: "No visible external lubricant leakage is found in the inspected areas.",
      required: false,
      evidenceClass: "SIMULATOR_ONLY"
    }
  ],
  hypotheses: [
    {
      id: "insufficient-lubrication",
      title: "Insufficient bearing lubrication due to low oil level",
      explanation: "The low indicated oil level, elevated bearing temperature and increased vibration are consistent with lubrication distress. The cause of the low level remains unconfirmed."
    },
    {
      id: "coupling-misalignment",
      title: "Pump-to-driver coupling misalignment",
      explanation: "Misalignment can produce vibration, but it does not explain the low oil level and elevated bearing temperature as well as the lubrication hypothesis."
    },
    {
      id: "rotor-imbalance",
      title: "Rotor or impeller imbalance",
      explanation: "Imbalance can increase vibration, but the collected evidence does not establish it and it does not explain the low oil level."
    },
    {
      id: "hydraulic-cavitation",
      title: "Hydraulic cavitation",
      explanation: "Cavitation can cause noise and vibration, but the case evidence does not include the characteristic hydraulic operating indicators needed to support this diagnosis."
    }
  ],
  correctHypothesisId: "insufficient-lubrication",
  actions: [
    {
      id: "controlled-lubrication-correction",
      title: "Keep the pump isolated; verify the unit-specific lubricant requirements, investigate the low level and its cause, correct the condition under the approved procedure, assess bearing condition, then verify before return to service.",
      explanation: "This action controls the identified mechanism without assuming the actual lubricant grade, bearing arrangement, fill quantity or acceptance limits. It also avoids treating the low level without investigating why it occurred."
    },
    {
      id: "top-up-and-restart",
      title: "Top up to the sight-glass mark and restart immediately.",
      explanation: "This assumes the correct lubricant and level, ignores the cause of lubricant loss, and does not assess possible bearing distress."
    },
    {
      id: "replace-mechanical-seal",
      title: "Replace the mechanical seal before further checks.",
      explanation: "The evidence does not identify a mechanical-seal failure, and seal replacement does not address the indicated bearing lubrication condition."
    },
    {
      id: "adjust-discharge-valve",
      title: "Throttle the discharge valve to reduce vibration.",
      explanation: "This attempts to suppress a symptom without identifying or correcting the bearing lubrication mechanism."
    }
  ],
  correctActionId: "controlled-lubrication-correction"
};
