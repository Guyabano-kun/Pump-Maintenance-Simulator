# Simulator Core Architecture

## Architectural rule

Engineering logic is independent of rendering, browser UI and asset format. The 3D scene displays equipment state; it does not own engineering rules.

## Core components

### Equipment Model
- Stores equipment identity, representative configuration, major components and current state.
- Marks each important characteristic as confirmed, assumed or unknown.
- Supports a simplified representative configuration for Training and Technician.

### Equipment State Engine
- Manages states such as operating, stopped, isolated, safe-to-open, opened, inspected, assembled and ready for commissioning.
- Enforces mandatory safety transitions and records actions.

### Maintenance Engine
- Checks task prerequisites, tools, safety gates and allowed work level.
- Provides simplified task sequences for Training and Technician.
- Rejects actions outside the scenario scope.

### Failure Engine
- Connects a limited set of failure modes to symptoms and diagnostic evidence.
- Keeps symptoms separate from diagnosis.
- Supports deeper competing hypotheses later for Expert.

### Behaviour Engine
- Initial release: transparent rule-based behaviour for vibration, temperature, leakage and lubrication condition.
- Scenario values are illustrative and labelled SIMULATOR-ONLY where they are not OEM data.
- No claim of CFD, rotor-dynamic or plant-grade predictive accuracy.

### Scenario Engine
- Loads initial state, defect, available clues, permitted actions and objectives.
- Produces repeatable sessions.

### Scoring Engine
- Scores safe work, procedure sequence, inspection, diagnosis, maintenance decision and verification.
- Critical safety violations cannot be offset by other points.
- Correct escalation is rewarded.

### Event Log
- Records actions, state transitions, evidence and outcomes.

## Data flow

User action → validation → safety/precondition checks → state and maintenance update → behaviour update → event log → 3D/UI update → scoring.

## Technology

- TypeScript for domain and application logic.
- Three.js/WebGL for 3D rendering.
- glTF/GLB for assets.
- Blender for asset authoring.
- HTML/CSS for browser UI.
- Automated tests for state transitions and scenarios.

## Dependency rule

Core domain packages must not depend on Three.js, DOM or UI components.

## Deferred Expert extension

Expert functionality may add unit-specific configuration packs, detailed dimensional inspection, advanced diagnostics and workshop overhaul procedures. These extend the same engines; they do not require a separate architecture.
