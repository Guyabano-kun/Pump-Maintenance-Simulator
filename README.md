# Interactive Centrifugal Pump Maintenance Simulator

Browser-based industrial maintenance training simulator. The reference equipment family is Flowserve Worthington WNC, a multistage diffuser-type barrel pump in the API 610 BB5 category.

> **Engineering status:** executable prototype, release 0.1.0. The current browser vertical slice implements the first Training isolation scenario using representative family-level geometry. It is not an exact replica of a specific installed pump and is not an approved work procedure.

## Objective

Train users to inspect, isolate, diagnose, perform basic maintenance tasks, assess defects, reassemble, and verify return to service through an interactive browser-based 3D environment.

## Training levels and fidelity

| Level | Intended scope | Required equipment detail |
|---|---|---|
| Training | Guided learning of safe sequence, component recognition, basic inspection and maintenance | Simplified representative pump model; clear hints |
| Technician | Independent basic inspection, fault diagnosis, routine maintenance, and correct escalation | Representative configuration with a practical set of components, tools, symptoms and failure scenarios |
| Expert | Advanced diagnosis and overhaul decisions for a defined pump configuration | Unit-specific OEM/as-built data, detailed geometry, controlled dimensions and acceptance criteria |

The first implementation target is **Training + Technician**. Expert-level fidelity is deferred, but the architecture is designed to extend the same domain engines and equipment model rather than introduce a separate simulator.

## Current executable scope — 0.1.0

- TypeScript + Vite browser application.
- Renderer-independent representative equipment configuration (WNC-REP-001).
- Three.js 3D viewport with orbit/zoom, component selection and exploded-view toggle.
- Ordered safety sequence: stop, electrical isolation, process isolation, depressurise, drain, verify zero energy, open access, inspect.
- State-transition rejection for actions attempted out of sequence.
- In-session event history and resettable scenario.
- Automated tests for key safety gates and state transitions.
- Explicit evidence labels: OEM-confirmed family facts, simulator assumptions and unknown unit-specific data.

The current visual model is deliberately schematic. It is not dimensionally accurate, does not encode a confirmed bearing/seal arrangement or stage count, and must not be used for maintenance planning.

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
| 08_Scenarios/ | Training scenarios |
| 09_3D_Assets/ | 3D asset register |
| 10_Validation/ | Engineering and software validation |
| 11_Release/ | Release controls |
| src/core/ | Executable renderer-independent domain model and state engine |
| src/viewer/ | Three.js visualisation adapter |
| src/scenarios/ | Executable scenario data |
| tests/ | Automated domain tests |

## Run locally

Requirements: Node.js 20.19+ or 22.12+.

    npm install
    npm run dev

Validation commands:

    npm run check
    npm test
    npm run build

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