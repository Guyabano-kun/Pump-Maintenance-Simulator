# Validation Strategy

## Validation status — release 0.3.0 implementation

The Scoring Engine and browser scorecard are implemented. Automated validation is pending the GitHub Actions run for this commit. The new regression coverage checks the 100-point complete path, first-attempt diagnosis/action penalties, proportional mandatory-evidence scoring and rejection of incomplete or reordered maintenance histories. Chromium coverage checks that a completed Technician case displays the scorecard and expected 100-point result. Do not treat this implementation as validated until the CI run passes.

The rubric is a training assessment, not a safety assurance instrument. Its isolation criterion confirms only the simulator's accepted state-transition history. It cannot verify site LOTO quality, actual absence of hazardous energy, permit compliance or physical work execution. The simulator does not currently persist rejected state-transition attempts, so the score must not be described as proof that no unsafe attempt was made.

## Validation status — release 0.2.2

The 0.2.2 implementation adds the third Technician case for mechanical-seal-area leakage. Its CI run completed successfully (GitHub Actions run 57). TypeScript validation, domain regression tests, production build and Chromium browser tests passed. This confirms software behaviour for the bounded simulator case, not a specific installed seal arrangement or OEM maintenance procedure.


## Validation status — release 0.2.1

### Training baseline
The 0.1.0 baseline passed TypeScript validation, domain regression tests, production build and Chromium browser smoke testing. The browser test verified WebGL canvas creation and the full eight-action isolation sequence with zero uncaught page errors.

### Technician diagnostic engine
The 0.2.0 implementation passed TypeScript validation, domain regression tests, production build and Chromium end-to-end testing for the lubrication-distress case.

### Second Technician case
The 0.2.1 implementation adds a second case for coupling misalignment and a case selector. Validation covers:
- Case catalog IDs and internal references.
- Required diagnostic evidence before hypothesis selection.
- Case-specific hypothesis and corrective-action IDs.
- Diagnostic rationales are withheld until the user submits a choice, preventing the interface from revealing the expected answer before assessment.
- Browser case selection and reset of the maintenance session.
- Complete isolation, diagnostic evidence, root-cause selection and corrective-action decision for both cases.
- Zero uncaught browser page errors during both end-to-end paths.

The 0.2.1 GitHub Actions run completed successfully. TypeScript validation, domain regression tests, production build and both Chromium end-to-end paths passed. The browser tests verified case selection, complete isolation, required diagnostic evidence, root-cause selection and corrective-action completion for both cases, with zero uncaught page errors. The run does not establish the accuracy of actual WNC unit data, real-world measurement limits or the physical fidelity of the schematic model.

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