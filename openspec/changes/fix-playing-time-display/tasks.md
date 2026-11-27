## 1. Normalize playing-time display

- [x] 1.1 Format numeric `tiempo_jugado` values as seconds in match tables and convert numeric seconds to minutes in all Stats aggregates.
- [x] 1.2 Preserve existing `MM:SS` string display and parsing behavior.

## 2. Verify the unit contract

- [x] 2.1 Add focused tests for numeric seconds and formatted strings.
- [x] 2.2 Run the relevant Stats tests and TypeScript/build validation.

## 3. Include complete live match player data

- [x] 3.1 Calculate movement-derived playing time for players on both teams, retaining selected-team-only plus-minus.
- [x] 3.2 Merge the active team's known roster into match rows without duplicating existing stat rows.
- [x] 3.3 Add focused tests for both-team playing time and roster-only match rows.
