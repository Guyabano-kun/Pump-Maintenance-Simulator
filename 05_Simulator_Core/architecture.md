# Simulator Core Architecture

## Architectural rule

Engineering logic is independent of rendering, browser UI, and asset format. The 3D scene is a view of the equipment state, not the owner of equipment truth.

## Logical components

### Equipment Model
- Defines equipment identity, configuration, components, interfaces, and evidence metadata.
- Holds current physical/maintenance state.
- Rejects configuration values without provenance or explicit assumption labels.

### Equipment State Engine
- Owns state transitions: operating, stopped, isolated, drained/depressurized, opened, inspected, assembled, ready for commissioning, commissioned.
- Enforces transition preconditions and records action history.

### Maintenance Engine
- Evaluates procedure steps, prerequisites, tools, hazards, hold points, and permitted work level.
- Prevents out-of-sequence or unauthorized actions.

### Failure Engine
- Maps scenario defects and operating conditions to symptoms and diagnostic evidence.
- Separates latent defect, observable symptom, diagnosis, and confirmed root cause.

### Physics/Behaviour Engine
- First release: bounded rule-based models with documented assumptions.
- Candidate domains: operating-point deviation, qualitative vibration response, thermal response, leakage state, lubrication condition, and damage progression.
- No unsupported CFD, seal-film, rotor-dynamic, or reliability claims.

### Scenario Engine
- Selects initial equipment condition, hidden defect(s), available evidence, constraints, and scenario objectives.
- Ensures deterministic scenario setup and reproducibility.

### Scoring Engine
- Scores safety, diagnostic quality, procedural compliance, repair disposition, assembly quality, and commissioning verification.
- Safety-critical violations must not be offset by speed or points elsewhere.

### Event/Audit Log
- Records actor action, timestamp, previous state, new state, rule evaluated, evidence, and outcome.
- Supports replay and assessment.

## Data flow

User action → command validation → safety/precondition checks → maintenance/state engine → engineering behaviour update → event log → 3D/UI rendering → scoring.

## Initial technology direction

- TypeScript for domain and application logic.
- Three.js/WebGL for rendering.
- glTF/GLB for geometry and materials.
- Blender for authoring/cleanup of 3D assets.
- HTML/CSS for interface.
- Automated unit, integration, schema, and scenario regression tests.

## Dependency rule

Core domain packages must not import Three.js, DOM, UI components, or browser-specific rendering modules. Adapters may translate core state into scene graph changes.

## Extensibility

Equipment-specific definitions should implement reusable interfaces. A future compressor or heat exchanger should reuse workflow, event, scoring, validation, and UI infrastructure where applicable, while retaining its own engineering model.
