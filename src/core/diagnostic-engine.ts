import type { MaintenanceState } from "./domain";

export interface DiagnosticCheckDefinition {
  id: string;
  title: string;
  tool: string;
  instruction: string;
  observation: string;
  required: boolean;
  evidenceClass: "SIMULATOR_ONLY";
}

export interface DiagnosticHypothesis {
  id: string;
  title: string;
  explanation: string;
}

export interface CorrectiveActionOption {
  id: string;
  title: string;
  explanation: string;
}

export interface DiagnosticCaseDefinition {
  id: string;
  revision: string;
  level: "Technician";
  title: string;
  equipmentConfigurationId: string;
  conditionReport: string[];
  configurationAssumptions: string[];
  requiredCheckIds: string[];
  checks: DiagnosticCheckDefinition[];
  hypotheses: DiagnosticHypothesis[];
  correctHypothesisId: string;
  actions: CorrectiveActionOption[];
  correctActionId: string;
}

export interface DiagnosticEvent {
  id: string;
  kind: "CHECK" | "DIAGNOSIS" | "ACTION";
  referenceId: string;
  correct: boolean | null;
  message: string;
}

export interface DiagnosticResult {
  accepted: boolean;
  correct?: boolean;
  completed: boolean;
  message: string;
}

export class DiagnosticEngine {
  private readonly performed = new Set<string>();
  private readonly events: DiagnosticEvent[] = [];
  private diagnosisConfirmed = false;
  private caseCompleted = false;

  constructor(private readonly diagnosticCase: DiagnosticCaseDefinition) {}

  get performedCheckIds(): readonly string[] {
    return [...this.performed];
  }

  get history(): readonly DiagnosticEvent[] {
    return this.events;
  }

  get isDiagnosisReady(): boolean {
    return this.diagnosticCase.requiredCheckIds.every(id => this.performed.has(id));
  }

  get isDiagnosisConfirmed(): boolean {
    return this.diagnosisConfirmed;
  }

  get completed(): boolean {
    return this.caseCompleted;
  }

  performCheck(checkId: string, maintenanceState: MaintenanceState): DiagnosticResult {
    if (maintenanceState !== "INSPECTED") {
      return this.reject("Diagnostic checks are locked until the equipment has passed the isolation and inspection sequence.");
    }
    if (this.caseCompleted) return this.reject("This diagnostic case is already complete.");
    const check = this.diagnosticCase.checks.find(item => item.id === checkId);
    if (!check) return this.reject("Unknown diagnostic check.");
    if (this.performed.has(checkId)) return this.reject("This check has already been recorded.");

    this.performed.add(checkId);
    const message = `${check.title}: ${check.observation}`;
    this.record("CHECK", checkId, null, message);
    return { accepted: true, completed: false, message };
  }

  submitDiagnosis(hypothesisId: string, maintenanceState: MaintenanceState): DiagnosticResult {
    if (maintenanceState !== "INSPECTED") {
      return this.reject("Diagnosis is locked until the equipment is in the inspected safe state.");
    }
    if (this.caseCompleted) return this.reject("This diagnostic case is already complete.");
    if (!this.isDiagnosisReady) {
      return this.reject("Complete all required diagnostic checks before selecting a root-cause hypothesis.");
    }
    if (this.diagnosisConfirmed) return this.reject("The diagnosis has already been confirmed.");
    const hypothesis = this.diagnosticCase.hypotheses.find(item => item.id === hypothesisId);
    if (!hypothesis) return this.reject("Unknown diagnostic hypothesis.");

    const correct = hypothesisId === this.diagnosticCase.correctHypothesisId;
    const message = correct
      ? `Diagnosis supported: ${hypothesis.title}. ${hypothesis.explanation} Select the appropriate corrective action.`
      : `Diagnosis not supported: ${hypothesis.title}. ${hypothesis.explanation} Reassess the collected evidence and competing hypotheses.`;
    if (correct) this.diagnosisConfirmed = true;
    this.record("DIAGNOSIS", hypothesisId, correct, message);
    return { accepted: true, correct, completed: false, message };
  }

  submitAction(actionId: string, maintenanceState: MaintenanceState): DiagnosticResult {
    if (maintenanceState !== "INSPECTED") {
      return this.reject("Corrective-action selection is locked outside the inspected safe state.");
    }
    if (this.caseCompleted) return this.reject("This diagnostic case is already complete.");
    if (!this.diagnosisConfirmed) return this.reject("Confirm the diagnosis before selecting a corrective action.");
    const action = this.diagnosticCase.actions.find(item => item.id === actionId);
    if (!action) return this.reject("Unknown corrective-action option.");

    const correct = actionId === this.diagnosticCase.correctActionId;
    const message = correct
      ? `Corrective-action plan accepted: ${action.title}. ${action.explanation} Technician case completed.`
      : `Action rejected: ${action.title}. ${action.explanation}`;
    if (correct) this.caseCompleted = true;
    this.record("ACTION", actionId, correct, message);
    return { accepted: true, correct, completed: this.caseCompleted, message };
  }

  reset(): void {
    this.performed.clear();
    this.events.length = 0;
    this.diagnosisConfirmed = false;
    this.caseCompleted = false;
  }

  private reject(message: string): DiagnosticResult {
    return { accepted: false, completed: this.caseCompleted, message };
  }

  private record(kind: DiagnosticEvent["kind"], referenceId: string, correct: boolean | null, message: string): void {
    this.events.push({
      id: `DGN-${String(this.events.length + 1).padStart(3, "0")}`,
      kind,
      referenceId,
      correct,
      message
    });
  }
}
