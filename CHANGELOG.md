# Changelog

## 0.3.0 — Technician assessment scoring
- Added renderer-independent Scoring Engine with a transparent 100-point rubric: isolation sequence (30), required evidence (30), root-cause assessment (20) and corrective-action decision (20).
- Scoring uses the first submitted diagnosis and action; repeated attempts cannot erase an initial incorrect decision.
- Added a post-completion scorecard with criterion-level rationale and an explicit limitation that recorded simulator transitions do not verify actual site LOTO or zero-energy conditions.
- Added unit tests for full marks, first-attempt penalties, partial evidence and invalid maintenance-history order.
- Integrated the scorecard into the browser UI and added a Chromium assertion for a 100-point completed case.


## 0.2.2 — Third Technician diagnostic case
- Added WNC-TEC-003 for external leakage localised to the mechanical-seal area.
- Added evidence checks for leak localisation, pre-shutdown leakage history and adjacent external joints.
- Explicitly left seal type, API support plan, auxiliary arrangement and internal failure mode unconfirmed; no leakage rate or acceptance limit is invented.
- Corrective action requires unit-specific seal identification and manufacturer instructions, with escalation to specialist service where required.
- Added diagnostic regression and Chromium end-to-end coverage for the third case.


## 0.2.1 — Second Technician diagnostic case
- Added WNC-TEC-002 for pump-to-driver coupling misalignment.
- Added a Technician case selector backed by a shared case catalog and generic Diagnostic Engine.
- Added laser shaft-alignment evidence with explicit simulator-only target; no actual coupling tolerance is claimed.
- Clarified that vibration/operating-temperature readings are pre-shutdown records and alignment checks require isolation plus an approved manual shaft-rotation method.
- Added catalog integrity tests and a second Chromium end-to-end path.
- Case switching resets the maintenance and diagnostic session to prevent evidence carry-over.
- Moved diagnostic rationales to post-selection feedback so Technician choices are not pre-cued by the interface.

## 0.2.0 — First Technician diagnostic case
- Added a renderer-independent Diagnostic Engine with safe-state gates, required-evidence checks, hypothesis assessment and corrective-action decision.
- Added Technician scenario WNC-TEC-001 for bearing lubrication distress, with explicit simulator-only configuration assumptions and observations.
- Added diagnostic regression tests and extended the Chromium end-to-end flow through the Technician case.
- Kept the underlying cause of lubricant loss unresolved; no OEM lubricant grade, quantity or numerical acceptance limit is invented.

## 0.1.0 — Initial browser vertical slice
- Added a TypeScript/Vite application foundation.
- Added renderer-independent equipment configuration and state-transition engine.
- Added a mandatory isolation sequence covering electrical and process isolation, depressurisation, draining and zero-energy verification.
- Added a Three.js representative WNC-family visualisation with horizontal shaft-axis schematic geometry, component selection and exploded view.
- Added the first Training scenario and automated state-engine tests.
- Added GitHub Actions CI for type-checking, regression tests, production build and Chromium browser smoke tests.
- Tightened the guard-opening transition to reject repeated execution.
- Updated architecture, application boundary, validation status and local run instructions.

All geometry is illustrative. This release does not represent a specific pump tag and does not provide approved maintenance instructions.

## 0.0.1 — Project foundation
- Established repository structure and engineering evidence controls.
- Recorded Flowserve Worthington WNC as the reference pump family, not a uniquely defined as-built unit.
- Separated field maintenance, workshop cartridge overhaul, and factory/specialist repair.
- Defined boundaries between equipment model, engineering engines, 3D rendering, and browser UI.
- Added standards and OEM source registers, configuration gaps, failure-model schema, workflow baseline and validation strategy.