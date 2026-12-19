# Training Scenario Contract

Each scenario is a versioned data package, not hard-coded UI behaviour.

## Required fields

- Scenario ID, title, revision, training level.
- Equipment configuration ID and evidence baseline.
- Initial equipment state and operating context.
- Hidden defect(s) and causal model references.
- Available symptoms, measurements, and instruments.
- Safety hazards and isolation requirements.
- Permitted work scope and escalation boundaries.
- Expected diagnostic path(s), including acceptable alternatives.
- Prohibited actions and critical safety violations.
- Assembly/commissioning acceptance criteria with source references.
- Scoring rubric and regression assertions.

## Training levels

### Training
- Guided sequence and contextual hints.
- Explanations for each safety and technical hold point.
- No bypass of critical safety gates.

### Technician
- Reduced hints.
- User selects diagnostic methods and interprets evidence.
- Correct escalation is scored positively.

### Expert
- Defect not disclosed.
- Limited time/resources may be introduced only where they do not incentivize unsafe work.
- Multiple plausible symptoms and competing hypotheses.
- Safety-critical violations result in scenario failure.

## Determinism

Given the same scenario revision and initial seed, the same actions must produce the same state transitions and score. Any randomized element must be seeded and recorded.
