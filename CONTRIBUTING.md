# Contributing

I maintain this project and review every pull request myself. Good first contributions:

1. Add a new guarded tool (e.g. `calendar.create`) with scope, schema validation and tests.
2. Add injection patterns to the output screener with a failing test first.
3. Improve the audit log view: filter by decision (ALLOW / BLOCK / NEEDS_APPROVAL / QUARANTINED).
4. Accessibility pass on the demo page (focus states, aria labels).
5. Docs: explain one guard with a worked example.

## Setup
Open `index.html` in a browser, or run the tests with `node --test`.
No build step, no API keys.

## Pull requests
- One change per PR, tests included for logic changes.
- Keep it dependency-free and keyless.
- Describe what you changed and how you verified it.
