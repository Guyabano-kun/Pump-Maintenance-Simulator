# Validation Strategy

## Validation status — release 0.2.0

### Training baseline
The 0.1.0 baseline passed TypeScript validation, domain regression tests, production build and a Chromium browser smoke test. The browser test verified WebGL canvas creation and the full eight-action isolation sequence with zero uncaught page errors.

### Technician extension
The 0.2.0 Technician diagnostic extension is committed. Its validation run is pending. The intended regression coverage includes:
- Diagnostic checks blocked until the maintenance state is INSPECTED.
- Required evidence checks must be completed before diagnosis.
- Corrective action is blocked until a supported diagnosis is confirmed.
- Unsupported actions do not complete the case.
- Correct corrective-action selection completes the case.
- Reset clears diagnostic evidence, diagnosis and completion state.
- Browser end-to-end execution covers the complete isolation and diagnostic case.

Browser validation is limited to headless Chromium and does not validate visual fidelity across physical devices, detailed 3D geometry, or engineering correctness beyond the explicitly bounded scenario evidence.

## Validation for Training and Technician

### 1. Equipment and evidence
- Representative configuration is internally consistent and clearly labelled.
- Major components used in scenarios are identified.
- Assumptions and unknowns are visible in the project data.
- No illustrative value is presented as an OEM limit.

### 2. Safety and workflow
- Isolation and safe-state gates cannot be bypassed.
- Unsafe or out-of-sequence actions are rejected.
- Stop-work and escalation paths work.
- Correct escalation is accepted and scored.

### 3. Simulator behaviour
- State transitions are tested.
- Each supported failure scenario produces the expected symptoms.
- Diagnostic choices lead to deterministic outcomes.
- Scenario-only behaviour values are clearly marked.
- Symptoms, evidence, hypotheses, failure mechanisms and corrective actions remain distinct.

### 4. 3D and browser
- Major component selection works.
- Camera controls and exploded view work.
- Component IDs map correctly to equipment state.
- Browser runtime and interaction are tested.

### 5. Regression
- Previously accepted scenarios are rerun after changes.
- Critical safety tests are mandatory for every release.

## Additional validation for Expert — deferred

- Unit-specific configuration reconciled against approved drawings and BOM.
- Dimensional values and acceptance limits traced to applicable OEM/standard/site sources.
- Seal and bearing procedures checked against component OEM documentation.
- Drawing-derived geometry reviewed.
- Advanced diagnostic and overhaul scenarios independently reviewed by a competent rotating-equipment specialist.

## Acceptance rule

Training and Technician can be released with a representative model and bounded rule-based behaviour. Expert cannot be released until its additional evidence and validation requirements are met. A successful source upload is not equivalent to a validated software release.