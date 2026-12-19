# Interactive Centrifugal Pump Maintenance Simulator

Browser-based industrial maintenance training simulator. The reference equipment family is Flowserve Worthington WNC, a multistage diffuser-type barrel pump in the API 610 BB5 category.

> **Engineering status:** project foundation only. The initial Training and Technician versions may use a clearly labelled representative WNC-family configuration. They are not an exact replica of a particular installed pump and are not a substitute for approved site procedures.

## Objective

Train users to inspect, isolate, diagnose, perform basic maintenance tasks, assess defects, reassemble, and verify return to service through an interactive browser-based 3D environment.

## Training levels and fidelity

| Level | Intended scope | Required equipment detail |
|---|---|---|
| Training | Guided learning of safe sequence, component recognition, basic inspection and maintenance | Simplified representative pump model; clear hints |
| Technician | Independent basic inspection, fault diagnosis, routine maintenance, and correct escalation | Representative configuration with a practical set of components, tools, symptoms and failure scenarios |
| Expert | Advanced diagnosis and overhaul decisions for a defined pump configuration | Unit-specific OEM/as-built data, detailed geometry, controlled dimensions and acceptance criteria |

The first implementation target is **Training + Technician**. Expert-level fidelity is explicitly deferred.

## Simplified initial scope

- One representative WNC/BB5 configuration, with its assumed features clearly identified.
- A practical set of major components rather than a complete manufacturing-level BOM.
- Core maintenance sequence: preparation, inspection, isolation, selected disassembly, defect assessment, assembly checks and commissioning.
- A focused set of common training failure scenarios.
- Rule-based behaviour for vibration, temperature, leakage and lubrication condition; no claim of plant-grade prediction.
- Simplified visual geometry sufficient for component recognition and interaction.

Safety-critical actions remain strict at every level. Simplification applies to model detail and diagnostic depth, not to isolation, stored-energy control, stop-work rules, or safe work sequencing.

## Repository map

| Path | Purpose |
|---|---|
| `01_Engineering_Basis/` | Design basis, evidence classification, standards and OEM references |
| `02_Pump_Model/` | Equipment family profile and representative configuration |
| `03_Maintenance_Knowledge/` | Maintenance workflow |
| `04_Failure_Knowledge/` | Failure taxonomy and causal model |
| `05_Simulator_Core/` | Domain and engineering engine boundaries |
| `06_3D_Engine/` | Rendering, interaction and asset pipeline |
| `07_Web_Application/` | Browser application |
| `08_Scenarios/` | Training scenarios |
| `09_3D_Assets/` | 3D asset register |
| `10_Validation/` | Engineering and software validation |
| `11_Release/` | Release controls |

## Engineering rules

1. Clearly distinguish OEM facts, industry references, simulator assumptions and unknowns.
2. Never present assumed geometry or values as actual WNC unit data.
3. Do not invent real-world torque, clearance, fit, seal-setting or vibration acceptance limits.
4. Simplified illustrative values may be used only as scenario parameters, visibly labelled as simulator-only.
5. Keep engineering logic separate from the 3D renderer and UI.
6. Safety gates cannot be bypassed for convenience or scoring.
7. Escalation to workshop/OEM level is a valid and sometimes required outcome.
8. Scenarios must be repeatable and regression-tested.

## Current evidence status

- Primary public OEM reference: Flowserve Worthington WNC User Instructions, PCN 87900030, June 2014.
- The exact contract cross-section drawing and unit-specific documents have not been obtained.
- The representative configuration is therefore suitable for Training and Technician learning only.
- Expert mode remains blocked until the required unit-specific evidence is available.

## Technology direction

TypeScript, Three.js/WebGL, glTF/GLB assets, Blender for asset authoring, and browser-native HTML/CSS.

## Source of truth

This repository is the controlled project record. Equipment facts, assumptions, engineering rules and scenario acceptance criteria must remain traceable.
