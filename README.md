# Interactive Centrifugal Pump Maintenance Simulator

Browser-based industrial maintenance training simulator. The initial reference equipment is the Flowserve Worthington WNC multistage diffuser-type barrel pump (API 610 BB5 family).

> **Engineering status:** project foundation and evidence register only. This repository does not yet contain an OEM-as-built pump definition, validated 3D geometry, or a validated physical simulation. Do not treat the representative model as a certified replica of a particular installed pump.

## Objective

Build a browser-based training environment in which a technician can inspect, isolate, diagnose, disassemble, assess, repair within the permitted maintenance level, reassemble, and commission a centrifugal pump. The simulator must teach technically defensible work practices and show credible consequences of incorrect actions.

## Current scope

- Reference equipment: Flowserve Worthington WNC, BB5 multistage diffuser barrel pump family.
- Training levels: Training, Technician, Expert.
- Maintenance boundaries: field maintenance, workshop cartridge overhaul, factory/specialist repair.
- Browser runtime: TypeScript, Three.js/WebGL, glTF/GLB assets.
- Engineering logic is separated from rendering and user-interface code.

## Repository map

| Path | Purpose |
|---|---|
| `01_Engineering_Basis/` | Design basis, evidence classification, standards and OEM references |
| `02_Pump_Model/` | Equipment family profile, configuration register, component model |
| `03_Maintenance_Knowledge/` | Workflows, inspection, disassembly, assembly and commissioning |
| `04_Failure_Knowledge/` | Failure taxonomy and causal diagnostic model |
| `05_Simulator_Core/` | Domain model and engine boundaries |
| `06_3D_Engine/` | Rendering, interaction and asset pipeline boundaries |
| `07_Web_Application/` | Browser application boundary |
| `08_Scenarios/` | Training scenario definitions |
| `09_3D_Assets/` | Asset intake and provenance rules |
| `10_Validation/` | Engineering and software validation gates |
| `11_Release/` | Release controls |

## Non-negotiable engineering rules

1. Never invent equipment-specific geometry, materials, fits, clearances, torques, bearing arrangements, seal configuration, operating limits, or failure rates.
2. Separate confirmed OEM data, standards-derived requirements, industry references, simulator assumptions, and unknowns.
3. Keep the as-built design basis separate from current best-practice references.
4. A WNC family description is not a unique pump configuration. The contract cross-section drawing and associated purchase-order documents govern the specific unit.
5. Mechanical-seal details must come from the seal OEM documentation for the selected seal.
6. The 3D layer visualizes state; it does not own engineering rules.
7. Every maintenance action must be gated by equipment state, procedure preconditions, hazards, tools, and verification criteria.
8. No simulated repair shall imply that a task is field-permissible if the OEM requires specialist facilities.
9. Every scenario must have deterministic expected outcomes and regression tests.
10. No release is accepted without engineering review and validation evidence.

## Current evidence status

- Public Flowserve WNC User Instructions, PCN 87900030, June 2014: identified as the primary public OEM reference.
- The manual states that the pump cross-section drawing is issued with the Purchase Order. That contract drawing has not been obtained.
- Exact WNC configuration remains **unconfirmed**.
- Standards editions are recorded in `01_Engineering_Basis/Standards/standards-register.md`; verify against licensed copies before detailed compliance claims.
- No validated CAD model or exact-unit 3D geometry is currently included.

## Getting started

This repository currently establishes the engineering and software foundation. Application implementation starts only after the representative configuration is explicitly bounded and the first training workflow is approved. The initial browser application must be runnable without proprietary desktop software.

## Source of truth

The repository is the controlled project record. Changes to equipment facts, engineering rules, failure logic, and scenario acceptance criteria must be traceable to evidence or explicitly labelled assumptions.
