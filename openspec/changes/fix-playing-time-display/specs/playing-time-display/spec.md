## ADDED Requirements

### Requirement: Display numeric playing time as seconds
Stats SHALL interpret numeric `tiempo_jugado` values as seconds and display them as `minutes:seconds`. Existing formatted `MM:SS` strings SHALL remain display-ready.

#### Scenario: Display a database playing-time value
- **WHEN** a match row contains numeric `tiempo_jugado` value `596`
- **THEN** Stats displays `9:56`

#### Scenario: Preserve a movement-formatted value
- **WHEN** a match row contains string `tiempo_jugado` value `9:56`
- **THEN** Stats displays `9:56` without reinterpreting it as seconds

### Requirement: Aggregate numeric playing time as minutes
Stats SHALL convert numeric `tiempo_jugado` seconds to minutes before calculating player and team aggregates, while preserving the existing `MM:SS` string parsing behavior.

#### Scenario: Aggregate numeric seconds
- **WHEN** a player has numeric playing-time value `596`
- **THEN** the aggregate adds `596 / 60` minutes

#### Scenario: Aggregate formatted playing time
- **WHEN** a player has string playing-time value `9:56`
- **THEN** the aggregate adds `9 + 56 / 60` minutes

### Requirement: Calculate movement playing time for both teams
Stats SHALL calculate movement-derived playing time for players on both teams, regardless of which team is selected. Plus-minus SHALL remain limited to the selected team's players.

#### Scenario: View the selected team's match
- **WHEN** the play-by-play contains substitution intervals for players on both teams
- **THEN** Stats calculates playing time for players on both teams
- **AND** calculates plus-minus only for players on the selected team

### Requirement: Include known roster players in match statistics
Stats SHALL include known players from the active team's roster in the match table even when they have no individual match-stat row. Existing match statistics SHALL be preserved, and missing numeric statistics SHALL start at zero.

#### Scenario: Display a roster player without a stat row
- **WHEN** a player belongs to the active team's known roster but has no individual stat row for the match
- **THEN** the player appears in the match table with zero-valued statistics
- **AND** the player's movement-derived playing time is displayed when available

#### Scenario: Avoid duplicate player rows
- **WHEN** a roster player already has an individual match-stat row
- **THEN** Stats displays that player once and preserves the existing statistics
