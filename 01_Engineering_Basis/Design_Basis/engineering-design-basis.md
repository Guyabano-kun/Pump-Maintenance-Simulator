# Engineering Design Basis

**Status:** Initial baseline, simplified delivery scope  
**Applies to:** Interactive Centrifugal Pump Maintenance Simulator  
**Reference family:** Flowserve Worthington WNC, API 610 BB5  
**Revision:** 0.2

## 1. Purpose

Define the engineering basis for a browser-based maintenance training simulator. The first release targets Training and Technician levels. It is a learning tool, not an OEM service instruction or substitute for permits, site procedures, or qualified supervision.

## 2. Equipment representation

The WNC is a multistage diffuser-type barrel pump family. The OEM manual describes a cartridge containing the pumping element, seals and bearings, fitted into a barrel/casing arrangement.

WNC configurations vary. The simulator will initially use **one representative family-level configuration** selected for training clarity. It must be labelled representative and must not be described as the exact configuration of a real pump tag.

For Training and Technician, a complete unit-specific drawing pack is not a prerequisite. A simplified component arrangement based on public OEM information and clearly documented assumptions is sufficient.

For Expert, unit-specific cross-section, GA, data sheet, BOM, rotor/bearing details, and mechanical-seal documentation remain mandatory.

## 3. Evidence classes

- **OEM-CONFIRMED:** stated in applicable OEM documentation.
- **UNIT-CONFIRMED:** verified against documents for a specific pump tag.
- **STANDARD-REFERENCE:** derived from a cited standard; applicability must be checked.
- **INDUSTRY-REFERENCE:** supported by recognized technical guidance.
- **SIMULATOR-ASSUMPTION:** simplified training input, not a plant fact.
- **UNKNOWN:** not established.

Apply evidence labels to important equipment characteristics, procedure rules and scenario parameters. For the initial non-Expert release, a concise source or assumption note is sufficient; full unit-level traceability is reserved for Expert.

## 4. Scope by training level

### Training
- Identify major pump components.
- Understand the maintenance sequence and basic hazards.
- Follow guided inspection and isolation steps.
- Recognize obvious symptoms such as leakage, abnormal temperature and vibration indication.
- Learn when to stop and escalate.

### Technician
- Perform a basic inspection independently.
- Select from a limited set of diagnostic tools.
- Interpret a focused set of symptoms and measurements.
- Identify a likely failure mode from a bounded scenario.
- Complete selected routine maintenance and assembly checks.
- Decide when work must be escalated to a workshop or specialist.

### Expert — deferred
- Detailed unit-specific diagnosis and repair disposition.
- Configuration-specific dimensional inspection and acceptance.
- Detailed cartridge overhaul and advanced seal/bearing work.
- Advanced competing failure hypotheses and deeper engineering analysis.
- Requires verified OEM/as-built data and specialist procedures.

## 5. Maintenance boundaries

The simulator distinguishes:
- **Field/basic maintenance:** inspection, safe isolation, routine checks and selected permitted maintenance tasks.
- **Workshop cartridge overhaul:** specialist tooling, detailed measurements, alignment fixtures and balancing where required.
- **Factory/specialist repair:** work requiring OEM or qualified specialist facilities.

Training and Technician users are not expected to execute workshop or factory repairs. Correct identification and escalation are sufficient.

## 6. Safety basis

Safety requirements are not simplified. Every level must enforce equipment identification, hazard awareness, isolation, stored-energy control, verification of safe state, and stop-work conditions before access or disassembly.

LOTO implementation depends on jurisdiction and site procedure. OSHA 29 CFR 1910.147 is a US reference, not a universal legal requirement.

## 7. Initial workflow

1. Equipment identification and job preparation.
2. External inspection and symptom capture.
3. Safe shutdown, isolation and zero-energy verification.
4. Selected basic disassembly.
5. Component recognition and visual defect assessment.
6. Basic maintenance or escalation decision.
7. Reassembly checks using scenario-defined instructions.
8. Pre-start checks.
9. Controlled commissioning scenario and post-maintenance verification.

## 8. Simulation fidelity

The first release may use simplified, rule-based behaviour. It may represent qualitative changes in vibration, temperature, leakage and lubrication condition. It must not claim validated CFD, rotor-dynamic, seal-film, or plant-grade predictive accuracy.

Illustrative numerical values may be used inside scenarios only when visibly labelled **SIMULATOR-ONLY** and must not be presented as OEM acceptance limits.

## 9. Expert-level hold points

Expert mode requires:
- Contract cross-section and GA.
- Pump data sheet and BOM.
- Confirmed bearing and seal configuration.
- Seal OEM drawings and instructions.
- Approved fits, clearances, runout and torque values.
- Hydraulic curve, test report and rotor balancing requirements.

These are not blockers for the Training and Technician release.
