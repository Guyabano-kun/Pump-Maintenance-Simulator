# Browser Application Boundary

## Purpose

Deliver the simulator through a modern browser without requiring users to install specialist engineering software.

## Application responsibilities

- Training session and scenario selection.
- 3D equipment viewport.
- Procedure/task panel.
- Instrument and measurement panel.
- Findings/diagnosis workspace.
- Safety status and hold-point indicators.
- Event history and assessment feedback.

## Technical direction

- TypeScript application.
- Three.js viewport.
- Browser-native HTML/CSS interface.
- Core engineering packages remain framework- and renderer-independent.
- Scenario data and equipment configuration are versioned and validated at load.

## UX rules

- Always show equipment identity and configuration status.
- Show current maintenance state and active safety barriers.
- Distinguish measured evidence, inferred diagnosis, and confirmed defect.
- Display source/acceptance basis for critical values.
- Never display an unknown value as a plausible numeric default.
- Provide explicit stop-work/escalation messages when prerequisites are missing.

## Offline and persistence

Initial scope should support deterministic local training sessions. Persistent user accounts, cloud synchronization, and analytics are later capabilities and must not be prerequisites for core engineering correctness.
