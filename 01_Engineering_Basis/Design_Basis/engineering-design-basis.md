# Engineering Design Basis

**Document status:** Initial controlled baseline  
**Applies to:** Interactive Centrifugal Pump Maintenance Simulator  
**Reference equipment:** Flowserve Worthington WNC family, API 610 BB5  
**Revision:** 0.1

## 1. Purpose

Define the engineering basis for a browser-based maintenance training simulator. The product is a training and decision-support tool, not an OEM service instruction, work permit, or substitute for site procedures.

## 2. Equipment basis

The WNC is a multistage diffuser-type barrel pump family. The OEM manual describes a cartridge containing the pumping element, seals, and bearings, installed in a barrel/casing arrangement. The casing arrangement permits cartridge removal without disturbing connected suction and discharge piping, subject to the actual installation and approved procedure.

The WNC family includes configuration alternatives. Examples described by the OEM include antifriction bearing arrangements and sleeve radial bearings with different thrust-bearing options; first-stage double-suction is also an option. These alternatives must not be combined into one supposedly universal configuration.

**Configuration rule:** a specific simulated unit is not considered defined until its contract cross-section drawing, general arrangement, data sheet, BOM, rotor/bearing details, and seal documentation have been reconciled.

## 3. Evidence hierarchy

Use evidence in this order, subject to applicability:

1. Unit-specific approved as-built/contract documents and OEM instructions.
2. Applicable licensed standards and regulatory/site requirements.
3. Component OEM documentation (mechanical seal, bearings, coupling, instrumentation).
4. Recognized industry guidance and technical literature.
5. Explicit simulator assumptions, clearly identified and bounded.

A lower-tier source cannot silently override a higher-tier requirement.

## 4. Evidence labels

- **OEM-CONFIRMED:** explicitly supported by applicable OEM documentation.
- **UNIT-CONFIRMED:** supported by approved documents for the specific pump tag.
- **STANDARD-REFERENCE:** supported by a cited standard; applicability and edition must be checked.
- **INDUSTRY-REFERENCE:** supported by credible technical literature or recognized guidance.
- **SIMULATOR-ASSUMPTION:** an intentionally simplified model input, not a plant fact.
- **UNKNOWN:** evidence is unavailable or conflicting.

Every equipment parameter and rule in the simulator must carry one of these labels and a source/reference identifier.

## 5. Maintenance boundaries

### Field maintenance
External inspection, safe isolation verification, condition checks, approved routine maintenance, and only those removal/replacement activities explicitly allowed by the applicable OEM instructions and site procedures.

### Workshop cartridge overhaul
Specialized cartridge disassembly and inspection, dimensional assessment, controlled fitting/replacement, use of dedicated alignment fixtures, and rotor balancing where required. The WNC OEM instructions describe specialized tooling and alignment requirements for cartridge work. This is not to be represented as ordinary field maintenance.

### Factory/specialist repair
Operations requiring OEM or qualified specialist facilities, controlled machining, specialist balancing, engineering disposition, or proprietary processes. The simulator must stop and escalate rather than inventing a field repair method.

## 6. Safety basis

The simulator shall enforce a safe sequence: identify equipment, assess hazards, isolate all relevant energy sources, apply the applicable site LOTO process, verify zero-energy state, drain/depressurize/flush as required, and confirm safe conditions before opening equipment.

LOTO requirements are jurisdiction- and site-dependent. OSHA 29 CFR 1910.147 is a US regulatory reference, not a universal legal rule. Actual site procedures and applicable local law govern real work.

## 7. Functional training sequence

1. Pre-job review and equipment identification.
2. Inspection and symptom capture.
3. Isolation and zero-energy verification.
4. Approved field disassembly / cartridge removal where in scope.
5. Component inspection and defect assessment.
6. Repair disposition: field, workshop, or specialist.
7. Assembly using configuration-specific procedure and controlled values.
8. Alignment and auxiliary-system checks as applicable.
9. Commissioning and controlled return to service.
10. Post-maintenance verification and handover.

## 8. Simulation fidelity

The first release should use a transparent, rule-based engineering model. Do not claim CFD-grade hydraulics, rotor-dynamic fidelity, seal-film simulation, or validated vibration prediction. Use bounded qualitative/quantitative models only where their inputs and validation basis are documented.

## 9. Exclusions

- No claim of API certification or OEM endorsement.
- No replacement for site permit-to-work, LOTO, risk assessment, or approved maintenance procedures.
- No universal WNC dimensional tolerances or torque values.
- No generic seal assembly instructions in place of the seal OEM manual.
- No fabricated failure probabilities or service-life predictions.

## 10. Open engineering hold points

- Obtain contract pump cross-section and GA.
- Obtain pump data sheet and full BOM.
- Confirm bearing and mechanical-seal configurations.
- Obtain seal OEM drawings and instructions.
- Obtain approved fits, clearances, runout limits, torque values, and balancing requirements.
- Confirm intended training audience, jurisdiction, and maintenance competency level.
