import { expect, it } from 'vitest';
import { libertadores2027 } from '../../src/domain/libertadores';
import { TEAMS } from '../../src/shared/teams';

it.each([5, 16, 17])('distribui as vagas com o Grêmio em %iº', (position) => {
  const table = Array.from({ length: 20 }, (_, i) => ({ id: i + 1, code: 'T' }));
  table[1] = { id: 1769, code: 'PAL' };
  table[position - 1] = TEAMS.gremio;
  const { groups, preliminary } = libertadores2027(table);
  expect(groups.size).toBe(6);
  expect(preliminary.size).toBe(2);
  expect(groups.has(TEAMS.gremio.id)).toBe(position <= 16);
  const firstPre = position === 16 ? 6 : 7;
  expect(table.flatMap((t, i) => (preliminary.has(t.id) ? [i + 1] : []))).toEqual([firstPre, firstPre + 1]);
});
