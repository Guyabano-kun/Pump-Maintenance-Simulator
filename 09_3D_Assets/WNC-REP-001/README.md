# WNC-REP-001 — Representative Pump Train Asset

**Branch:** `assets/wnc-pump-assembly-model`  
**Asset class:** Representative family-level training model  
**Reference family:** Flowserve Worthington WNC / API 610 BB5  
**Status:** Visual concept v0.1 — not drawing-derived or OEM-validated.

## Scope
Horizontal barrel pump, generic electric motor, spacer coupling with guard, common steel baseplate, grout layer, concrete foundation, anchor bolts, lifting lugs and nameplates.

## Engineering boundary
The repository's engineering basis identifies the public Worthington WNC User Instructions, PCN 87900030 (June 2014), as the family reference. No unit-specific GA, cross-section, data sheet, BOM or CAD geometry is registered as received. Therefore all dimensions and details in this asset are **SIMULATOR-ASSUMPTIONS**.

This model is not an exact WNC replica. In particular, nozzle orientation, bearing details, seal arrangement, coupling selection, motor dimensions, foundation design and anchorage require confirmation against the selected pump's controlled documents before drawing-derived status can be claimed.

## Coordinate system and nominal envelope
- X: pump/motor shaft axis.
- Y: vertical.
- Z: transverse.
- Units: metres.
- Approximate foundation envelope: 6.4 × 2.55 m.
- Approximate top of foundation: Y = 0.62 m.
- Approximate overall height: 2.68 m.

These are modelling assumptions only, not installation dimensions.

## Files
- `WNC-REP-001_pump_train_on_baseplate.glb`: generated preview asset delivered separately in this work session.
- `WNC-REP-001_model_generator.py`: procedural source used to create the GLB.
- `WNC-REP-001_asset_manifest.json`: component groups, units, fidelity and limitations.

## Acceptance status
- Geometry generation: PASS.
- GLB export and reload: PASS.
- Component mesh count: 109.
- Visual review: preliminary only; engineering review and user acceptance pending.
- OEM dimensional validation: NOT PERFORMED.
