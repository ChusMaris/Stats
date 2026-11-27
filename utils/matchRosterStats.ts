import type { EstadisticaJugadorPartido, Plantilla } from '../types';

export const mergeMatchRosterStats = (
  matchStats: EstadisticaJugadorPartido[],
  roster: Plantilla[],
  matchId: number | string,
  playerSeconds: Record<string, number> = {}
): EstadisticaJugadorPartido[] => {
  const rowsByPlayerId = new Map(
    matchStats.map((stat) => [String(stat.jugador_id), stat])
  );

  for (const player of roster) {
    const playerId = String(player.jugador_id);
    if (rowsByPlayerId.has(playerId)) continue;

    const secondsKey = `${String(matchId).toLowerCase()}_${playerId.toLowerCase()}`;
    const seconds = playerSeconds[secondsKey];
    rowsByPlayerId.set(playerId, {
      id: `${matchId}:${playerId}`,
      partido_id: matchId,
      jugador_id: player.jugador_id,
      puntos: 0,
      valoracion: 0,
      mas_menos: 0,
      tiempo_jugado: Number.isFinite(seconds) ? Math.max(0, seconds) : 0,
      asistencias: 0,
      tapones_favor: 0,
      faltas_cometidas: 0,
      t1_anotados: 0,
      t1_intentados: 0,
      t2_anotados: 0,
      t2_intentados: 0,
      t3_anotados: 0,
      t3_intentados: 0
    });
  }

  return [...rowsByPlayerId.values()].sort((a, b) => (b.puntos || 0) - (a.puntos || 0));
};
