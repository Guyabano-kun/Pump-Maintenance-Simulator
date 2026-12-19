# Browser Application Boundary

## Purpose

Deliver the simulator through a modern browser without requiring users to install specialist engineering software.

## Implemented in release 0.1.0

- Training scenario header and objective.
- Three.js equipment viewport with orbit, zoom, component selection and exploded view.
- Ordered maintenance task panel.
- Safety boundary notice.
- Current maintenance state.
- Component evidence classification and description.
- Event history and scenario reset.

## Technical implementation

- TypeScript application.
- Vite development/build toolchain.
- Three.js viewport.
- Browser-native HTML/CSS interface.
- Renderer-independent domain modules in src/core/.
- Scenario data in src/scenarios/.
- Automated tests in tests/.

## UX rules

- Always show equipment identity and configuration status.
- Show current maintenance state and active safety barriers.
- Distinguish measured evidence, inferred diagnosis, and confirmed defect.
- Display source/acceptance basis for critical values.
- Never display an unknown value as a plausible numeric default.
- Provide explicit stop-work/escalation messages when prerequisites are missing.

## Known prototype limitations

- Only one Training scenario is wired into the UI.
- Technician workflow, instruments, diagnosis workspace and scoring are not yet implemented.
- The current Three.js geometry is schematic primitive geometry, not CAD-derived.
- No persistent session storage, user accounts, cloud synchronisation or analytics.
- Browser compatibility and performance have not yet been validated across target devices.

## Offline and persistence

Initial scope should support deterministic local training sessions. Persistent user accounts, cloud synchronization, and analytics are later capabilities and must not be prerequisites for core engineering correctness.