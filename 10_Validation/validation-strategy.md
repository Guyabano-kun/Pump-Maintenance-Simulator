# Validation Strategy

## Validation status — release 0.1.0

Implemented automated tests cover:
- Rejection of guard opening before zero-energy verification.
- Acceptance of the mandatory ordered isolation sequence.
- Rejection of depressurisation before process isolation.

The tests are defined in tests/state-engine.test.ts. A GitHub Actions workflow now runs TypeScript checks, domain regression tests, a production build, and Chromium browser smoke tests on pushes and pull requests. The GitHub Actions run for the current repository revision completed successfully. TypeScript validation, domain regression tests, production build, Chromium startup, WebGL canvas creation, and the full eight-action isolation sequence all passed. The browser smoke test also reported zero uncaught page errors. This validates the current browser vertical slice in headless Chromium; it does not validate visual fidelity across physical devices, detailed 3D geometry, or engineering correctness of future maintenance procedures.

## Validation for initial release — Training and Technician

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
- Basic diagnostic choices lead to deterministic outcomes.
- Scenario-only behaviour values are clearly marked.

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