import type { DiagnosticCaseDefinition } from "../core/diagnostic-engine";
import { BEARING_LUBRICATION_CASE } from "./technician-bearing-lubrication";
import { COUPLING_MISALIGNMENT_CASE } from "./technician-coupling-misalignment";
import { MECHANICAL_SEAL_LEAKAGE_CASE } from "./technician-mechanical-seal-leakage";

export const TECHNICIAN_CASES: DiagnosticCaseDefinition[] = [
  BEARING_LUBRICATION_CASE,
  COUPLING_MISALIGNMENT_CASE,
  MECHANICAL_SEAL_LEAKAGE_CASE
];
