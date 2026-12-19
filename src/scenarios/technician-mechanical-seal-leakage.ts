import type { DiagnosticCaseDefinition } from "../core/diagnostic-engine";

export const MECHANICAL_SEAL_LEAKAGE_CASE: DiagnosticCaseDefinition = {
  id: "WNC-TEC-003",
  revision: "0.2.2",
  level: "Technician",
  title: "External leakage localised to the mechanical-seal area",
  equipmentConfigurationId: "WNC-REP-001",
  conditionReport: [
    "An external process-fluid leak was reported in the mechanical-seal area while the pump was operating.",
    "The leak was observed to increase during the recorded operating period.",
    "The pump has been stopped and isolated for inspection. No leakage rate, fluid identity or seal acceptance limit is specified."
  ],
  configurationAssumptions: [
    "For this scenario only, the representative pump is configured with a mechanical seal and an externally accessible seal-gland area.",
    "The seal type, arrangement, materials, auxiliary piping and API seal-support plan are not defined; no particular seal design or plan is implied.",
    "The simulator observations are illustrative and do not establish the internal failure mode or the suitability of field seal repair."
  ],
  requiredCheckIds: ["leak-origin", "operating-leak-history", "adjacent-joints"],
  checks: [
    {
      id: "leak-origin",
      title: "Localise the external leakage source",
      tool: "Inspection light and visual examination",
      instruction: "With the equipment isolated, depressurised and drained as required by the approved site procedure, inspect the accessible seal-gland area. Do not loosen seal components or disturb connections during this check.",
      observation: "The simulated wetting and residue are localised at the mechanical-seal gland area; the exact internal leakage path is not visible.",
      required: true,
      evidenceClass: "SIMULATOR_ONLY"
    },
    {
      id: "operating-leak-history",
      title: "Review the leakage history",
      tool: "Operator log / pre-shutdown condition record",
      instruction: "Review the recorded observations made while the pump was operating. Do not pressurise or restart the isolated pump to reproduce the leak.",
      observation: "The recorded leakage from the seal area increased during operation relative to the earlier observation.",
      required: true,
      evidenceClass: "SIMULATOR_ONLY"
    },
    {
      id: "adjacent-joints",
      title: "Inspect adjacent external joints",
      tool: "Inspection light and visual examination",
      instruction: "Inspect accessible nearby process connections and external joints for an alternative leakage origin. Do not dismantle joints.",
      observation: "No visible wetting is found at the adjacent inspected process joints; this supports, but does not prove, localisation to the seal assembly.",
      required: true,
      evidenceClass: "SIMULATOR_ONLY"
    },
    {
      id: "seal-support-review",
      title: "Review the installed seal support arrangement",
      tool: "Approved P&ID / seal support system documentation",
      instruction: "If the installed arrangement documentation is available, identify the actual seal support and auxiliary connections. Do not infer a plan from the generic simulator model.",
      observation: "The scenario does not provide unit-specific seal support documentation; the installed arrangement remains unverified.",
      required: false,
      evidenceClass: "SIMULATOR_ONLY"
    }
  ],
  hypotheses: [
    {
      id: "seal-assembly-leakage",
      title: "Leakage originating from the mechanical-seal assembly",
      explanation: "The observed leakage is localised to the seal-gland area, increased during operation and was not observed at the adjacent inspected joints. The evidence localises the source to the seal assembly but does not identify the internal failure mode."
    },
    {
      id: "adjacent-process-joint-leak",
      title: "Leakage from an adjacent process connection or joint",
      explanation: "An external joint can leak into the seal area, but the inspected adjacent joints are dry in this scenario."
    },
    {
      id: "seal-support-connection-leak",
      title: "Leakage from a seal-support or auxiliary connection",
      explanation: "An auxiliary connection could be a source, but the installed arrangement and its connections have not been established. Further documentation and inspection are required before excluding this possibility."
    },
    {
      id: "residual-spillage",
      title: "Residual fluid or unrelated external spillage",
      explanation: "Residual fluid can create misleading wetting, but the recorded increase during operation and the localised condition make this less consistent with the available evidence."
    }
  ],
  correctHypothesisId: "seal-assembly-leakage",
  actions: [
    {
      id: "controlled-seal-assessment",
      title: "Keep the pump isolated; identify the installed seal and support arrangement from unit-specific records, preserve the as-found condition, and assess the seal under the seal manufacturer's instructions. Confirm whether field work is permitted or specialist seal service is required before any dismantling or replacement.",
      explanation: "This responds to the localised leakage without assuming seal type, API plan, materials, repairability or acceptance criteria. It also prevents an unsupported field repair and requires the correct seal documentation."
    },
    {
      id: "tighten-gland",
      title: "Tighten the seal gland or fasteners until the visible leakage stops.",
      explanation: "This is not an approved generic correction. It may disturb seal setting or damage components, and the actual seal design and tightening requirements are unknown."
    },
    {
      id: "restart-to-confirm",
      title: "Restart the pump and observe the seal area to confirm the leak.",
      explanation: "The pump is isolated and the leak has already been documented during operation. Restarting solely to reproduce leakage is not a controlled diagnostic action."
    },
    {
      id: "replace-bearing",
      title: "Replace the pump bearings before inspecting the seal.",
      explanation: "The evidence localises the reported leakage to the seal area and does not establish bearing damage."
    }
  ],
  correctActionId: "controlled-seal-assessment"
};
