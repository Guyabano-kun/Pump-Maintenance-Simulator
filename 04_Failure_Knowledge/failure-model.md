# Failure Knowledge Model

Every failure record must preserve the causal chain:

**Failure Mode → Physical Mechanism → Observable Symptoms → Diagnostic Method → Root Cause → Corrective Action → Verification**

## Initial failure families (hypotheses to be scenario-tested)

| Component/system | Failure mode candidates | Observable evidence | Diagnostic methods |
|---|---|---|---|
| Rotor | Imbalance, bending, damage | Vibration pattern, runout, inspection findings | Vibration analysis, runout measurement, visual/NDT as applicable |
| Shaft | Wear, cracking, excessive runout | Surface damage, dimensional deviation, vibration | Dimensional inspection, runout, suitable NDT |
| Impellers | Erosion, corrosion, mechanical damage | Surface loss, deposits, damage, performance change | Visual and dimensional inspection, material assessment |
| Wear rings | Excessive wear/clearance | Internal wear, reduced hydraulic performance | Clearance measurement against OEM limits |
| Radial bearings | Wear, overheating, lubrication distress | Temperature, vibration, debris, condition | Oil/grease inspection, vibration, dimensional inspection |
| Thrust bearing | Wear or excessive axial movement | Axial position/trend, temperature, vibration | Axial movement measurement and bearing inspection |
| Mechanical seal | Leakage, face damage, secondary seal failure | Leakage, temperature, flush/barrier abnormalities | Seal system checks and seal OEM inspection procedure |
| Coupling | Misalignment or damage | Vibration, temperature, wear | Alignment measurement and visual inspection |
| Barrel/casing | Corrosion, erosion, damage | Wall loss, pitting, leakage | Suitable NDT and dimensional inspection |
| Lubrication | Contamination or insufficient supply | Oil condition, temperature, wear debris | Sampling, level/flow checks, oil analysis |
| Hydraulic operation | Cavitation, recirculation, off-design operation | Noise, vibration, pressure/flow instability, damage | Operating-point assessment against approved curve and system conditions |

This is an initial engineering taxonomy, not a statement of observed WNC failure frequency or probability.

## Implemented Technician cases

### WNC-TEC-001 — lubrication distress
This case models a representative oil-lubricated bearing-housing arrangement as an explicit simulator-only assumption. Low indicated oil level, elevated bearing-housing temperature and increased vibration relative to the scenario baseline are corroborating evidence for insufficient lubrication. Absence of visible external leakage is additional negative evidence only; it does not prove where the lubricant went. The underlying cause of the low level remains unresolved and must be investigated. No numerical OEM limits, lubricant grade, fill quantity or bearing-specific acceptance criteria are asserted.

### WNC-TEC-002 — coupling misalignment
This case models a generic flexible coupling and accessible laser-alignment measurement points as explicit simulator-only assumptions. A simulated alignment result outside the scenario target, combined with an increased axial vibration component and bearing temperatures near baseline, supports the misalignment hypothesis. The scenario target is not an OEM tolerance. Actual coupling type, alignment criteria, soft-foot condition, baseplate condition and pipe strain remain unverified and must be checked against the applicable unit documentation and site procedure.

## Root-cause discipline

- Symptoms are not root causes.
- A single symptom may have multiple causes.
- Do not diagnose a defect from one indicator when corroborating evidence is required.
- Record competing hypotheses and evidence that discriminates between them.
- Corrective action must address the mechanism/root cause, not merely suppress the symptom.
- Verification must demonstrate that the original failure mechanism is no longer present or is controlled.

## Taxonomy alignment

Use ISO 14224 concepts for equipment hierarchy, failure modes, failure mechanisms, causes, and maintenance actions. Confirm exact taxonomy terms against a licensed copy before claiming strict conformity.
