import { describe, expect, it } from 'vitest';
import { calculatePlusMinusFromMovements } from '../services/dataService';

describe('calculatePlusMinusFromMovements', () => {
  it('calculates playing time for both teams while limiting plus-minus to the selected team', () => {
    const movements = [
      { id: 1, partido_id: 42, jugador_id: 'home-player', periodo: 1, minuto: 10, segundo: 0, tipo_movimiento: 112 },
      { id: 2, partido_id: 42, jugador_id: 'away-player', periodo: 1, minuto: 10, segundo: 0, tipo_movimiento: 112 },
      { id: 3, partido_id: 42, jugador_id: 'home-player', periodo: 1, minuto: 5, segundo: 0, tipo_movimiento: 115 },
      { id: 4, partido_id: 42, jugador_id: 'away-player', periodo: 1, minuto: 5, segundo: 0, tipo_movimiento: 115 }
    ];

    const result = calculatePlusMinusFromMovements(
      movements,
      new Set(['home-player']),
      false,
      10,
      { '42': true }
    );

    expect(result.playerSeconds).toEqual({
      '42_home-player': 300,
      '42_away-player': 300
    });
    expect(result.playerPlusMinus).toEqual({ '42_home-player': 0 });
  });
});
