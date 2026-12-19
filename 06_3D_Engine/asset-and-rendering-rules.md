# 3D Engine and Asset Pipeline Rules

## Rendering responsibility

The 3D engine displays equipment and interaction targets. It does not decide whether a maintenance action is safe or technically permitted.

## Initial asset target — Training and Technician

A simplified representative WNC/BB5 model is sufficient. Prioritize:
- Overall pump assembly recognition.
- Major casing/barrel and cartridge arrangement.
- Major visible components used in the selected scenarios.
- Clear selection/highlighting and basic exploded view.
- Readable component names and status.

A complete manufacturing-level model, every fastener, internal passage and exact dimensional geometry are not required for the first release.

## Geometry fidelity levels

1. **Concept:** explanatory shape, not dimensional.
2. **Representative:** family-level training arrangement; not an exact unit replica.
3. **Drawing-derived:** reconstructed from controlled unit drawings.
4. **Validated:** checked against approved dimensional sources and reviewed.

The initial model is level 2 at most. Expert mode requires level 3 or 4 for the relevant equipment details.

## Asset format and tools

- Runtime: glTF/GLB.
- Renderer: Three.js/WebGL.
- Authoring: Blender.
- Every interactive major component maps to a stable engineering component ID.

## Interaction

- Orbit, pan, zoom and fit-to-view.
- Select/highlight major components.
- Basic exploded view.
- Show available actions according to the maintenance-engine state.
- Do not make visually clickable a component action that is not permitted.

## Quality checks

Check scale consistency, orientation, pivots, hierarchy, component IDs, browser performance and visual clarity. Exact drawing comparison is required only when claiming drawing-derived or validated fidelity.
