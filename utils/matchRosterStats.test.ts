import { describe, expect, it } from 'vitest';
import { mergeMatchRosterStats } from './matchRosterStats';

describe('mergeMatchRosterStats', () => {
  it('includes roster players without match stats and uses their calculated time', () => {
    const rows = mergeMatchRosterStats(
      [{
        id: 1,
        partido_id: 42,
        jugador_id: 'player-with-stats',
        puntos: 7
      }],
      [
        { equipo_id: 10, jugador_id: 'player-with-stats', dorsal: 8 },
        { equipo_id: 10, jugador_id: 'player-without-stats', dorsal: 12 }
      ],
      42,
      { '42_player-without-stats': 596 }
    );

    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ jugador_id: 'player-with-stats', puntos: 7 });
    expect(rows[1]).toMatchObject({
      jugador_id: 'player-without-stats',
      puntos: 0,
      tiempo_jugado: 596
    });
  });

  it('does not duplicate players already present in match stats', () => {
    const rows = mergeMatchRosterStats(
      [{ id: 1, partido_id: 42, jugador_id: 'player-1', puntos: 2 }],
      [{ equipo_id: 10, jugador_id: 'player-1', dorsal: 8 }],
      42
    );

    expect(rows).toHaveLength(1);
    expect(rows[0].puntos).toBe(2);
  });
});
