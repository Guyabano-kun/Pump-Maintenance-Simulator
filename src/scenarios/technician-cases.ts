import type { DiagnosticCaseDefinition } from "../core/diagnostic-engine";
import { BEARING_LUBRICATION_CASE } from "./technician-bearing-lubrication";
import { COUPLING_MISALIGNMENT_CASE } from "./technician-coupling-misalignment";

export const TECHNICIAN_CASES: DiagnosticCaseDefinition[] = [
  BEARING_LUBRICATION_CASE,
  COUPLING_MISALIGNMENT_CASE
];
