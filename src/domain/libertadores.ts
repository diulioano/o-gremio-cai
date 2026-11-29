import { TEAMS } from '../shared/teams';
import type { TeamInfo } from './standings';

/** Projeção da Libertadores 2027 com o Palmeiras campeão continental e finalista da Copa do Brasil com o Grêmio. */
export function libertadores2027(table: readonly Pick<TeamInfo, 'id' | 'code'>[]) {
  const eligible = table.slice(0, Math.max(0, table.length - 4));
  const groups = new Set(
    eligible
      .filter(
        (t) => t.id === TEAMS.gremio.id || t.code === TEAMS.gremio.code || t.id === 1769 || t.code === 'PAL',
      )
      .map((t) => t.id),
  );
  const preliminary = new Set<number>();
  for (const team of eligible) {
    if (groups.size < 6) groups.add(team.id);
    else if (!groups.has(team.id) && preliminary.size < 2) preliminary.add(team.id);
  }
  return { groups, preliminary };
}
