# Simulator Core Architecture

## Architectural rule

Engineering logic is independent of rendering, browser UI and asset format. The 3D scene displays equipment state; it does not own engineering rules.

## Implemented vertical slice — 0.2.1

### Equipment Model
- src/core/domain.ts
- Holds the representative WNC-REP-001 family-level configuration and stable component IDs.
- Each component carries an evidence class: OEM-confirmed family fact, simulator assumption or unknown.
- Unit tag, stage count and unverified unit-specific attributes remain unknown/null.

### Equipment State Engine
- src/core/state-engine.ts
- Owns the maintenance state and validates all state transitions.
- Enforces pump stop, electrical isolation, process isolation, depressurisation, draining and zero-energy verification before access.
- Rejects out-of-sequence actions without mutating state or event history.
- Emits structured events for accepted transitions.

### Maintenance Engine
- src/core/maintenance-engine.ts
- Defines the ordered initial isolation and external-inspection task sequence.
- The UI presents actions, but the state engine remains the enforcement point.

### Scenario Engine
- src/scenarios/first-isolation.ts — safe preparation and external inspection.
- src/scenarios/technician-cases.ts — registry of Technician diagnostic cases.
- src/scenarios/technician-bearing-lubrication.ts — WNC-TEC-001, simulator-only oil-lubricated bearing arrangement.
- src/scenarios/technician-coupling-misalignment.ts — WNC-TEC-002, simulator-only flexible coupling and alignment target.
- Scenario data is separate from UI rendering. The browser selects a case and passes its data contract to the shared Diagnostic Engine.

### Diagnostic Engine
- src/core/diagnostic-engine.ts
- Enforces the inspected-safe-state prerequisite for diagnostic checks.
- Requires all mandatory evidence checks before diagnosis.
- Separates evidence collection, root-cause hypothesis selection and corrective-action decision.
- Records diagnostic events and rejects premature or duplicate actions.
- Uses scenario definitions rather than case-specific branching in the engine.
- Does not assign real-world thresholds or convert simulator observations into OEM acceptance criteria.

### 3D Adapter
- src/viewer/pump-viewer.ts
- Three.js owns schematic geometry, camera, picking and exploded-view presentation only.
- The schematic shaft axis is horizontal; the geometry is not CAD-derived or dimensionally accurate.
- Stable component IDs connect visual objects to the equipment model.
- No maintenance permissions, safety rules or equipment state transitions are implemented in the viewer.

### Browser Application
- src/main.ts and src/style.css
- Renders scenario instructions, task sequence, safety boundary, component evidence and event history.
- Case selection resets the maintenance and diagnostic session to prevent evidence from one case carrying into another.
- Calls the domain engines and reflects their results.

## Core components — planned extensions

- General Failure Engine: reusable failure mechanisms, causal propagation and configurable fault combinations.
- Behaviour Engine: transparent rule-based vibration, temperature, leakage and lubrication response.
- Scoring Engine: safety gates, procedural sequence, diagnosis, maintenance decision and verification.
- Persistence adapter: deterministic session save/load.
- Instrument model: simulated measurement tools and traceable measurement results.

These components remain future extensions. Add them as independent domain modules when their first scenario requires them; do not pre-build unused abstractions.

## Data flow

User action → domain validation → safety/precondition checks → state transition → event record → UI/3D refresh.

The viewer is a downstream presentation adapter and cannot authorize an action.

## Dependency rule

Core domain modules must not import Three.js, DOM, browser APIs or UI components. The viewer and browser application may depend on core domain contracts; the reverse dependency is prohibited.

## Deferred Expert extension

Expert functionality extends the same engines through verified unit-specific configuration packs, dimensional inspection, advanced diagnostics and workshop overhaul procedures. It does not require a separate architecture. Expert release remains blocked by the unit-specific evidence hold points in the equipment configuration and validation strategy.