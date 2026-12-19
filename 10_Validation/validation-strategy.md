# Validation Strategy

## Validation layers

### 1. Evidence validation
- Every nontrivial engineering parameter has source, revision, applicability, units, and evidence class.
- Conflicts are logged; no silent selection.
- Unknowns remain null/unknown, not guessed.

### 2. Domain model validation
- Equipment configuration schema validation.
- State-transition tests.
- Maintenance precondition and safety-gate tests.
- Failure-causality consistency checks.
- Units and dimensional consistency checks.

### 3. Engineering rule validation
- Each numerical limit traced to OEM, licensed standard, or approved site basis.
- Independent engineering review for safety-critical rules.
- No unvalidated numerical prediction presented as plant-grade.

### 4. Scenario validation
- Deterministic replay.
- Expected diagnosis and acceptable alternatives.
- Negative tests for unsafe/out-of-sequence actions.
- Regression tests for all previously accepted scenarios.

### 5. 3D validation
- Geometry-to-drawing review at claimed fidelity level.
- Component-ID coverage.
- Assembly hierarchy and exploded transforms.
- Browser performance and interaction tests.

### 6. Release validation
- No unresolved critical safety or configuration defects.
- All required tests pass.
- Change log and source register updated.
- Release notes state limitations and supported configurations.

## Acceptance rule

A feature is not complete merely because it renders or runs. It is complete only when its engineering basis, state behaviour, failure behaviour, tests, and known limitations are reviewed and recorded.
