import type { DiagnosticCaseDefinition, DiagnosticEvent } from "./diagnostic-engine";
import type { DomainEvent, MaintenanceState } from "./domain";

export interface ScoreCriterion {
  id: "safety-sequence" | "evidence-completeness" | "diagnostic-accuracy" | "action-selection";
  title: string;
  earned: number;
  available: number;
  rationale: string;
}

export interface AssessmentScore {
  total: number;
  maximum: 100;
  percentage: number;
  rating: "EXCELLENT" | "COMPETENT" | "DEVELOPING" | "NOT_PASSED";
  criteria: ScoreCriterion[];
}

const REQUIRED_ISOLATION_SEQUENCE: DomainEvent["action"][] = [
  "STOP_PUMP",
  "ISOLATE_ELECTRICAL",
  "ISOLATE_PROCESS",
  "DEPRESSURISE",
  "DRAIN",
  "VERIFY_ZERO_ENERGY",
  "OPEN_GUARD",
  "INSPECT_EXTERNAL"
];

/**
 * Deterministic, scenario-independent assessment.
 * First submitted diagnosis/action is used so repeated guessing cannot erase an initial error.
 * The safety criterion verifies the accepted state-transition history; it does not claim to
 * detect rejected attempts, site LOTO quality or real-world procedural compliance.
 */
export class ScoringEngine {
  assess(
    diagnosticCase: DiagnosticCaseDefinition,
    maintenanceHistory: readonly DomainEvent[],
    diagnosticHistory: readonly DiagnosticEvent[],
    finalState: MaintenanceState
  ): AssessmentScore {
    const completedSequence = finalState === "INSPECTED"
      && maintenanceHistory.length === REQUIRED_ISOLATION_SEQUENCE.length
      && REQUIRED_ISOLATION_SEQUENCE.every((action, index) =>
        maintenanceHistory[index]?.action === action
      );

    const requiredCompleted = diagnosticCase.requiredCheckIds.filter(id =>
      diagnosticHistory.some(event => event.kind === "CHECK" && event.referenceId === id)
    ).length;
    const evidenceRatio = diagnosticCase.requiredCheckIds.length === 0
      ? 1
      : requiredCompleted / diagnosticCase.requiredCheckIds.length;

    const firstDiagnosis = diagnosticHistory.find(event => event.kind === "DIAGNOSIS");
    const diagnosisCorrect = firstDiagnosis?.referenceId === diagnosticCase.correctHypothesisId
      && firstDiagnosis.correct === true;

    const firstAction = diagnosticHistory.find(event => event.kind === "ACTION");
    const actionCorrect = firstAction?.referenceId === diagnosticCase.correctActionId
      && firstAction.correct === true;

    const criteria: ScoreCriterion[] = [
      {
        id: "safety-sequence",
        title: "Isolation sequence",
        earned: completedSequence ? 30 : 0,
        available: 30,
        rationale: completedSequence
          ? "All eight required state transitions were recorded in the prescribed order."
          : "The complete prescribed isolation and inspection transition sequence is not evidenced."
      },
      {
        id: "evidence-completeness",
        title: "Required evidence",
        earned: Math.round(30 * evidenceRatio * 10) / 10,
        available: 30,
        rationale: `${requiredCompleted} of ${diagnosticCase.requiredCheckIds.length} mandatory checks recorded. Additional checks do not replace mandatory evidence.`
      },
      {
        id: "diagnostic-accuracy",
        title: "Root-cause assessment",
        earned: diagnosisCorrect ? 20 : 0,
        available: 20,
        rationale: firstDiagnosis
          ? diagnosisCorrect
            ? "The first submitted hypothesis matched the scenario-supported diagnosis."
            : "The first submitted hypothesis was not supported. Later retries do not erase the initial decision."
          : "No diagnosis was submitted."
      },
      {
        id: "action-selection",
        title: "Corrective-action decision",
        earned: actionCorrect ? 20 : 0,
        available: 20,
        rationale: firstAction
          ? actionCorrect
            ? "The first submitted corrective-action decision matched the scenario acceptance criterion."
            : "The first submitted action was not the accepted scenario response. Later retries do not erase the initial decision."
          : "No corrective-action decision was submitted."
      }
    ];

    const total = Math.round(criteria.reduce((sum, item) => sum + item.earned, 0));
    const rating: AssessmentScore["rating"] = total >= 90
      ? "EXCELLENT"
      : total >= 75
        ? "COMPETENT"
        : total >= 50
          ? "DEVELOPING"
          : "NOT_PASSED";

    return { total, maximum: 100, percentage: total, rating, criteria };
  }
}
