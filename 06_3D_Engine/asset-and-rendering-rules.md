# 3D Engine and Asset Pipeline Rules

## Rendering responsibility

The 3D engine renders the equipment model and exposes interaction targets. It does not decide whether a maintenance action is safe, technically valid, or procedurally permitted.

## Asset format and tooling

- Runtime exchange format: glTF/GLB.
- Authoring/editing: Blender.
- Runtime renderer: Three.js/WebGL.
- Asset metadata must map visual nodes to stable engineering component IDs.

## Component identity

Each interactive mesh/node must carry or map to:
- Stable component ID.
- Component type.
- Parent assembly ID.
- Visibility/selection metadata.
- Exploded-view transform (if supported).
- Evidence/configuration reference.

Do not use mesh names as the sole source of engineering identity.

## Geometry fidelity levels

1. **Concept geometry:** explanatory shape only; visibly labelled non-dimensional.
2. **Representative geometry:** family-level arrangement; not an exact unit replica.
3. **Drawing-derived geometry:** reconstructed from controlled drawings with recorded revision.
4. **Validated geometry:** checked against approved dimensional sources and reviewed.

The initial WNC asset must be no higher than representative geometry until contract drawings/CAD are obtained.

## Interaction

- Select/highlight components.
- Camera orbit, pan, zoom, fit-to-view.
- Exploded view with deterministic component transforms.
- Tool/component interaction only when enabled by maintenance-engine state.
- Clear distinction between visual affordance and permitted action.

## Performance and quality

- Optimize mesh count and draw calls without losing engineering identification.
- Use level of detail only where it does not obscure training-critical geometry.
- Keep source assets and exported GLB linked by version and checksum.
- Validate scale, orientation, normals, pivots, hierarchy, and node IDs at import.
