import type { DiagnosticCaseDefinition } from "../core/diagnostic-engine";

export const COUPLING_MISALIGNMENT_CASE: DiagnosticCaseDefinition = {
  id: "WNC-TEC-002",
  revision: "0.2.1",
  level: "Technician",
  title: "Elevated vibration with coupling alignment deviation",
  equipmentConfigurationId: "WNC-REP-001",
  conditionReport: [
    "The pump-driver train has developed increased vibration relative to its recorded baseline.",
    "The condition report indicates a stronger axial vibration component than previously observed.",
    "No numerical OEM vibration or coupling-alignment acceptance limits are supplied or implied."
  ],
  configurationAssumptions: [
    "For this scenario only, the train is represented with a generic flexible coupling and accessible alignment measurement points.",
    "The coupling type, OEM alignment tolerances, baseplate condition and actual pipe-strain state are not confirmed for any particular WNC installation.",
    "The simulated alignment result is relative to a scenario-only target and must not be treated as a real-world tolerance."
  ],
  requiredCheckIds: ["laser-alignment", "vibration", "bearing-temperature"],
  checks: [
    {
      id: "laser-alignment",
      title: "Measure pump-to-driver alignment",
      tool: "Laser shaft-alignment system",
      instruction: "With the pump and driver isolated, confirm safe access and an approved manual shaft-rotation method before measuring. Do not energize or jog the driver for alignment readings; compare only with the scenario target.",
      observation: "The simulated shaft alignment is outside the scenario target in both offset and angular alignment.",
      required: true,
      evidenceClass: "SIMULATOR_ONLY"
    },
    {
      id: "vibration",
      title: "Check vibration pattern",
      tool: "Portable vibration meter — pre-shutdown recorded data",
      instruction: "Review axial and radial vibration readings collected while the pump was operating. Do not attempt a running vibration measurement on an isolated unit.",
      observation: "The axial vibration component is elevated relative to baseline; the indication is consistent with, but not unique to, misalignment.",
      required: true,
      evidenceClass: "SIMULATOR_ONLY"
    },
    {
      id: "bearing-temperature",
      title: "Check bearing-housing temperature",
      tool: "Infrared thermometer — recorded pre-shutdown readings",
      instruction: "Review pump and driver bearing-housing temperature readings captured immediately before shutdown; do not treat post-shutdown cooling temperatures as operating values.",
      observation: "Bearing-housing temperatures remain close to the scenario baseline.",
      required: true,
      evidenceClass: "SIMULATOR_ONLY"
    },
    {
      id: "coupling-inspection",
      title: "Inspect coupling condition",
      tool: "Inspection light",
      instruction: "Inspect visible coupling components for damage, looseness or abnormal wear after safe access is confirmed.",
      observation: "No obvious external damage to the simulated flexible coupling element is identified.",
      required: false,
      evidenceClass: "SIMULATOR_ONLY"
    }
  ],
  hypotheses: [
    {
      id: "coupling-misalignment",
      title: "Pump-to-driver coupling misalignment",
      explanation: "The simulated alignment check is outside its scenario target and the axial vibration component has increased, while bearing temperature remains near baseline."
    },
    {
      id: "rotor-imbalance",
      title: "Rotor or impeller imbalance",
      explanation: "Imbalance can increase vibration, but the alignment measurement provides more direct evidence for the misalignment hypothesis in this case."
    },
    {
      id: "insufficient-lubrication",
      title: "Insufficient bearing lubrication",
      explanation: "The available bearing-temperature evidence does not support lubrication distress, and the alignment measurement remains unexplained by this hypothesis."
    },
    {
      id: "hydraulic-cavitation",
      title: "Hydraulic cavitation",
      explanation: "The case does not provide the required hydraulic operating indicators, and the alignment measurement points to a mechanical train issue."
    }
  ],
  correctHypothesisId: "coupling-misalignment",
  actions: [
    {
      id: "controlled-alignment-correction",
      title: "Keep the train isolated; verify the installed coupling and its OEM/project alignment criteria, inspect soft foot, baseplate and pipe strain, correct alignment under the approved procedure, record final readings and complete controlled verification before return to service.",
      explanation: "This addresses the identified alignment condition while requiring the actual coupling data and acceptance criteria to be confirmed. It also checks common contributors rather than adjusting the coupling in isolation."
    },
    {
      id: "balance-rotor",
      title: "Proceed directly to rotor balancing without resolving the alignment deviation.",
      explanation: "Balancing does not correct the measured shaft alignment deviation and may mask the actual mechanical train condition."
    },
    {
      id: "replace-bearing",
      title: "Replace both pump bearings immediately.",
      explanation: "The current evidence does not establish bearing damage, and bearing replacement does not correct the measured alignment deviation."
    },
    {
      id: "throttle-discharge",
      title: "Throttle the discharge valve to reduce vibration.",
      explanation: "This changes the hydraulic operating point without addressing the measured mechanical alignment condition."
    }
  ],
  correctActionId: "controlled-alignment-correction"
};
