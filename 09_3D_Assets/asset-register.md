# 3D Asset Register

No pump CAD or validated geometry is currently included.

| Asset ID | Description | Fidelity | Source | Status |
|---|---|---|---|---|
| WNC-REP-PUMP-001 | Representative WNC/BB5 family assembly | Representative only | To be modelled from public OEM manual and clearly bounded references | Not created |
| WNC-REP-CARTRIDGE-001 | Representative cartridge assembly | Representative only | Contract drawing required for exact configuration | Not created |
| WNC-REP-ROTOR-001 | Representative rotor assembly | Concept only until drawing received | Rotor drawing required | Not created |
| TOOL-GENERIC-001 | Generic maintenance tools | Generic | Tool specification/reference to be defined | Not created |

## Asset acceptance

Before merge, each asset must pass:
- Stable engineering component IDs.
- Correct hierarchy and pivots.
- Known units and scale.
- Provenance and revision metadata.
- No false claim of exact OEM geometry.
- Visual review against source drawings.
- GLB import/export regression.


## Imported CC0 assets — first external asset integration

| Asset ID | Description | Fidelity | Source / license | Runtime use |
|---|---|---|---|---|
| ENV-FACTORY-HALL-001 | Steel-frame industrial factory hall, 25.3 × 12.4 × 46.35 m | Generic industrial environment; not the user's CAD building | tevy Factory Hall v1, CC0 1.0 — https://tevy.dev/models/factory-hall/v1/lod0.glb | Hall shell / structural environment |
| MOTOR-INDUSTRIAL-CC0-001 | Industrial electric motor, 1.26 × 1.04 × 1.87 m published bounds | Generic motor; dimensions are asset bounds, not an OEM datasheet | Mint Electric Motor, CC0 1.0 — https://mint.gg/free-3d-models/electric-motor | Visual driver mesh |
| CHARACTER-MENTOR-CC0-001 | Industrial worker in orange coveralls and hard hat, 1.9 m published height | Static character mesh; not rigged or animated | Mint Oil Rig Worker, CC0 1.0 — https://mint.gg/free-3d-models/oil-rig-worker | Mentor visual |

### Engineering boundary

- The supplied CAD screenshots remain the layout reference; they do not provide machine-readable geometry or verified dimensions.
- The imported factory hall is a generic industrial shell, not a reconstruction of the supplied CAD building.
- The four pump trains remain representative BB5-family procedural geometry. The imported generic motor is a visual asset only and does not establish a specific motor model or rating.
- The mentor asset is static. It does not contain a skeleton or animation clips.
- The CC0 assets are loaded from pinned external URLs at runtime. If a host becomes unavailable, the scene uses its built-in environment/character fallbacks where available.
- No imported asset is represented as exact OEM or drawing-derived geometry.
