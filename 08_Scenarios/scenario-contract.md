# Training Scenario Contract

Scenarios are data packages, not hard-coded UI behaviour.

## Required scenario fields

- Scenario ID, title, revision and training level.
- Representative equipment configuration ID.
- Initial equipment state and operating context.
- Defect or training objective.
- Symptoms and available instruments.
- Safety hazards and mandatory isolation steps.
- Permitted actions and escalation boundaries.
- Expected diagnosis or acceptable answer range.
- Prohibited actions and critical safety violations.
- Scenario acceptance checks and scoring rubric.

For Training and Technician, source references may point to the representative model and scenario assumptions. Unit-specific OEM acceptance criteria are not required unless the scenario claims to represent a real pump tag.

## Training

- Guided sequence with hints.
- Component recognition and basic safety awareness.
- User follows inspection and isolation steps.
- Feedback explains why an action is correct or incorrect.

## Technician

- Minimal hints.
- User chooses inspection tools and interprets a focused set of symptoms.
- User identifies likely failure mode and decides whether to perform basic maintenance or escalate.
- Correct escalation is scored positively.

Technician diagnostic cases must:
- Require a completed safe-state and inspection workflow before diagnostic checks.
- Preserve the operating-state context of evidence: vibration and operating-temperature readings must be recorded while running and reviewed as historical data after isolation; do not imply live running measurements on isolated equipment.
- Permit shaft-alignment checks only after isolation and under an approved safe manual-rotation method; never imply energising or jogging the driver for alignment.
- Separate observed evidence from hypotheses and confirmed causes.
- Include competing hypotheses and evidence that discriminates between them.
- Distinguish the identified failure mechanism from any unresolved underlying cause.
- Prevent corrective-action selection until a diagnosis is supported by the required evidence.
- Label scenario-generated observations and configuration assumptions explicitly.
- Use a shared diagnostic engine driven by scenario data; do not create case-specific engine branches.
- Reset all evidence and decisions when the user changes cases.

## Expert — deferred

- Specific pump tag and verified OEM/as-built configuration.
- Detailed inspection measurements and unit-specific acceptance limits.
- Competing failure hypotheses and advanced diagnostic evidence.
- Workshop cartridge overhaul and specialist repair decisions.
- No Expert scenario should be released using invented unit-specific data.

## Determinism

The same scenario revision and action sequence must produce the same state transitions and score. Any randomized element must be seeded and recorded.