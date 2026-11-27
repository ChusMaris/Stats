## Why

The database stores `tiempo_jugado` as integer seconds, but Stats treats numeric values as minutes when formatting a player's match time. This makes stored fallback values appear as hundreds of minutes. Live match tables also omit roster players without individual stat rows, and movement-derived playing time was limited to the currently selected team.

## What Changes

- Treat numeric `tiempo_jugado` values as seconds when formatting match playing time.
- Convert numeric seconds to minutes for aggregates while preserving existing `MM:SS` string handling.
- Include known players from either team's roster in match tables even when they have no individual stat row.
- Calculate movement-derived playing time for both teams, while keeping plus-minus limited to the selected team.
- Keep federation persistence in integer seconds; do not convert the database values to decimal minutes.

## Capabilities

### New Capabilities
- `playing-time-display`: Format and aggregate persisted playing-time values consistently in Stats.

### Modified Capabilities

## Impact

- `components/TeamStats.tsx`: match-time formatting, roster-backed match rows, and minute aggregation.
- `components/PlayerModal.tsx`: player-history minute aggregation.
- `services/dataService.ts`: movement-derived playing time for both teams and global/historical minute aggregation.
- The Scraper API continues to persist `computed.seconds` as integer seconds in `estadisticas_jugador_partido.tiempo_jugado`.
