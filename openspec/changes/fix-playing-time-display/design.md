## Context

The database column `estadisticas_jugador_partido.tiempo_jugado` is an integer containing seconds. `fetchTeamStats` calculates movement-based time for players on the selected team and replaces their stored value with an `MM:SS` string when available. Other players retain the integer database value. The movement timeline already contains both teams, but the calculation previously discarded players outside the selected team's roster. Match tables are built from individual stat rows, which can omit roster players when the live importer has no numeric stats to persist for them. `TeamStats` also interprets numeric values as decimal minutes, which explains why movement-derived times look correct while fallback times can appear as hundreds of minutes.

## Goals / Non-Goals

**Goals:**
- Render numeric `tiempo_jugado` values as seconds in match tables.
- Convert numeric seconds to decimal minutes when aggregating playing time.
- Preserve existing handling of `MM:SS` string values generated from movements or existing text data.
- Calculate movement-derived seconds for players on both teams while retaining selected-team-only plus-minus.
- Show known team-roster players in match tables when no individual stats row exists, using zero stats and movement time when available.

**Non-Goals:**
- Change the database column type or the Scraper API's seconds-based persistence contract.
- Recalculate or migrate existing database rows.
- Change the movement interval calculation rules.

## Decisions

1. Treat numeric `tiempo_jugado` values as integer seconds. This matches the verified PostgreSQL `integer` column and the federation source's `computed.seconds` field.
2. Keep formatted strings such as `9:56` as display-ready values. For aggregations, continue parsing `MM:SS` strings into minutes while converting numeric seconds by dividing by 60.
3. Fix all Stats parsing/formatting call sites that consume this field so the match table, player history, and aggregate minutes use one consistent unit. Changing Scraper to store decimal minutes is rejected because the persisted column is integer seconds.
4. Build each match's player rows by combining its persisted stat rows with the active team's known roster. Persisted stats take precedence; roster-only rows start with zero stats and use calculated player seconds when available.
5. Calculate movement-derived seconds for all players with movement intervals. Keep plus-minus calculation restricted to players on the selected team.

## Risks / Trade-offs

- [Some older textual values may already contain `MM:SS`] → Preserve strings as-is for display and parse them using the existing string logic for aggregations.
- [Movement-derived time may differ from stored time] → Keep the existing movement calculation; only correct formatting and numeric aggregation of the stored fallback values.

## Migration Plan

No database migration is needed. Deploy the Stats frontend change; rollback consists of reverting the formatter and numeric aggregation changes.

## Open Questions

None.
