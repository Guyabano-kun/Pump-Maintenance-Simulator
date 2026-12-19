# Interactive Centrifugal Pump Maintenance Simulator

Browser-based industrial maintenance training simulator. The reference equipment family is Flowserve Worthington WNC, a multistage diffuser-type barrel pump in the API 610 BB5 category.

> **Engineering status:** release 0.3.0. The application contains a Training isolation workflow, three Technician diagnostic cases and a deterministic Technician assessment scorecard using representative family-level equipment data. It is not an exact replica of a specific installed pump and is not an approved work procedure.

## Objective

Train users to inspect, isolate, diagnose, perform basic maintenance tasks, assess defects, reassemble, and verify return to service through an interactive browser-based 3D environment.

## Training levels and fidelity

| Level | Intended scope | Required equipment detail |
|---|---|---|
| Training | Guided learning of safe sequence, component recognition, basic inspection and maintenance | Simplified representative pump model; clear hints |
| Technician | Independent basic inspection, fault diagnosis, routine maintenance, and correct escalation | Representative configuration with a practical set of components, tools, symptoms and failure scenarios |
| Expert | Advanced diagnosis and overhaul decisions for a defined pump configuration | Unit-specific OEM/as-built data, detailed geometry, controlled dimensions and acceptance criteria |

The first implementation target is **Training + Technician**. Expert-level fidelity is deferred, but the architecture is designed to extend the same domain engines and equipment model rather than introduce a separate simulator.

## Current executable scope — 0.3.0

- TypeScript + Vite browser application.
- Renderer-independent representative equipment configuration (WNC-REP-001).
- Three.js 3D viewport with orbit/zoom, component selection and exploded-view toggle.
- Ordered safety sequence: stop, electrical isolation, process isolation, depressurise, drain, verify zero energy, open access, inspect.
- State-transition rejection for actions attempted out of sequence.
- In-session maintenance and diagnostic event histories; scenario reset.
- Technician case selector with three cases:
  - WNC-TEC-001 — bearing lubrication distress.
  - WNC-TEC-002 — pump-to-driver coupling misalignment.
  - WNC-TEC-003 — external leakage localised to the mechanical-seal area.
- Diagnostic checks using sight-glass inspection, pre-shutdown condition-monitoring records, laser shaft-alignment system and visual inspection.
- Safe diagnostic sequencing: running-condition vibration/temperature data is reviewed from pre-shutdown records; alignment checks are performed only after isolation and approved safe manual shaft rotation.
- Mandatory evidence collection before diagnosis, competing root-cause hypotheses and controlled corrective-action selection.
- Renderer-independent Scoring Engine with a transparent 100-point rubric: isolation sequence (30), required evidence completeness (30), first root-cause decision (20), first corrective-action decision (20).
- First-attempt scoring: later retries do not erase an incorrect initial diagnosis or action.
- Post-completion scorecard with criterion-level rationale and explicit limits on what simulator sequence scoring can verify.
- Automated scoring rubric regression tests and Chromium scorecard assertion.
- Automated domain regression tests and Chromium end-to-end tests for all three Technician cases.
- Explicit evidence labels: OEM-confirmed family facts, simulator assumptions, simulator-only observations and unknown unit-specific data.

Both Technician cases use explicit scenario-specific configuration assumptions. WNC-TEC-001 assumes an oil-lubricated bearing housing; WNC-TEC-002 assumes a generic flexible coupling and simulated alignment target; WNC-TEC-003 assumes a mechanical-seal arrangement with an externally accessible gland area, without defining seal type or support plan. Neither assumption confirms the arrangement of a particular WNC pump. No lubricant grade, fill quantity, real-world vibration threshold, temperature limit, coupling tolerance or bearing acceptance criterion is invented. The underlying cause of the low oil level and actual coupling alignment acceptance criteria remain unresolved pending unit-specific evidence.

The 3D model remains schematic. It is not dimensionally accurate, does not encode a confirmed bearing/seal arrangement or stage count, and must not be used for maintenance planning.

## Safety and engineering boundaries

1. Clearly distinguish OEM facts, industry references, simulator assumptions and unknowns.
2. Never present assumed geometry or values as actual WNC unit data.
3. Do not invent real-world torque, clearance, fit, seal-setting or vibration acceptance limits.
4. Safety gates cannot be bypassed for convenience or scoring.
5. Actual electrical and process isolation, LOTO, depressurisation, draining and zero-energy verification remain governed by approved site procedures.
6. Correct escalation to workshop/OEM level is a valid outcome.
7. Core engineering logic must not depend on Three.js, DOM or UI.
8. Scenarios must be repeatable and regression-tested.

## Repository map

| Path | Purpose |
|---|---|
| 01_Engineering_Basis/ | Design basis, evidence classification, standards and OEM references |
| 02_Pump_Model/ | Equipment family profile and representative configuration |
| 03_Maintenance_Knowledge/ | Maintenance workflow |
| 04_Failure_Knowledge/ | Failure taxonomy and causal model |
| 05_Simulator_Core/ | Domain and engineering engine boundaries |
| 06_3D_Engine/ | Rendering, interaction and asset pipeline |
| 07_Web_Application/ | Browser application |
| 08_Scenarios/ | Training and Technician scenarios |
| 09_3D_Assets/ | 3D asset register |
| 10_Validation/ | Engineering and software validation |
| 11_Release/ | Release controls |
| src/core/ | Executable renderer-independent domain, state and diagnostic engines |
| src/viewer/ | Three.js visualisation adapter |
| src/scenarios/ | Executable scenario data |
| tests/ | Automated domain tests |
| e2e/ | Chromium browser end-to-end tests |

## Run locally

Requirements: Node.js 20.19+ or 22.12+.

    npm install
    npm run dev

Validation commands:

    npm run check
    npm test
    npm run build
    npm run test:e2e

## Expert extension path

Expert capability can be developed incrementally on the existing architecture:

- Replace representative configuration values with a verified pump-tag configuration pack.
- Load drawing-derived component geometry while preserving stable component IDs.
- Add dimensional inspection records with source, tolerance, measurement method and uncertainty.
- Add bearing and mechanical-seal configuration-specific procedures.
- Add advanced diagnostic hypotheses and evidence weighting.
- Add workshop/factory repair workflows and independent acceptance checks.

Expert release remains blocked until the applicable unit-specific OEM/as-built evidence and specialist validation are available. New Expert functionality must not silently reinterpret representative Training data as actual equipment data.

## Source of truth

This repository is the controlled project record. Equipment facts, assumptions, engineering rules and scenario acceptance criteria must remain traceable.