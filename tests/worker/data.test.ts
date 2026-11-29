// GET /api/data: specs/001-migracao-framework-web/contracts/api-data.md e o delta em
// specs/002-atualizacao-por-minuto/contracts/api-data.md.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CACHE_KEY, getData, slim, type FdResponse, withFixes } from '../../src/worker/data';
import type { DataError, DataPayload, SlimMatch } from '../../src/shared/api';

const MIN = 60_000;
const HOUR = 60 * MIN;
/** jogo em andamento: deixa a janela ao vivo aberta em qualquer horário */
function liveMatch(): SlimMatch {
  const t = { id: 1, name: 'T', tla: 'T', crest: null };
  return {
    id: 9,
    md: 33,
    status: 'IN_PLAY',
    utc: new Date().toISOString(),
    h: t,
    a: { ...t, id: 2 },
    hs: 0,
    as: 0,
  };
}

const fd: FdResponse = {
  matches: [
    {
      id: 1,
      matchday: 33,
      status: 'FINISHED',
      utcDate: '2026-11-01T19:00:00Z',
      homeTeam: { id: 1767, name: 'Grêmio FBPA', shortName: 'Grêmio', tla: 'FBP', crest: 'g.png' },
      awayTeam: { id: 6684, name: 'Internacional', shortName: null, tla: 'INT', crest: null },
      score: { fullTime: { home: 2, away: 1 } },
    },
  ],
};

function fakeEnv(token: string, cached?: DataPayload) {
  const store = new Map<string, string>();
  if (cached) store.set(CACHE_KEY, JSON.stringify(cached));
  const CACHE = {
    get: (k: string) => Promise.resolve(store.has(k) ? (JSON.parse(store.get(k) ?? '') as unknown) : null),
    put: (k: string, v: string) => {
      store.set(k, v);
      return Promise.resolve();
    },
  };
  return { env: { FOOTBALL_DATA_TOKEN: token, CACHE } as unknown as Env, store };
}
const waits: Promise<unknown>[] = [];
const ctx = {
  waitUntil: (p: Promise<unknown>) => waits.push(p),
  passThroughOnException: () => undefined,
} as unknown as ExecutionContext;

afterEach(() => {
  vi.restoreAllMocks();
});

describe('withFixes', () => {
  const t = (id: number, name: string, crest: string | null) => ({ id, name, tla: 'X', crest });
  it('Athletico: nome e escudo atuais, nos dois lados do jogo; os outros ficam iguais', () => {
    const ath = t(1768, 'Paranaense', 'https://crests.football-data.org/1768.png');
    const gre = t(1767, 'Grêmio', 'https://crests.football-data.org/1767.png');
    const m = {
      id: 1,
      md: 34,
      status: 'TIMED',
      utc: '2026-11-01T19:00:00Z',
      h: ath,
      a: gre,
      hs: null,
      as: null,
    };
    const out = withFixes({ fetchedAt: 0, matches: [m, { ...m, id: 2, h: gre, a: ath }] });
    expect(out.matches[0]?.h).toEqual({ id: 1768, name: 'Athletico-PR', tla: 'X', crest: '/athletico.svg' });
    expect(out.matches[1]?.a.name).toBe('Athletico-PR');
    expect(out.matches[0]?.a).toEqual(gre);
  });
});

describe('getData', () => {
  it('sem token: dados demo', async () => {
    const r = await getData(fakeEnv('').env, ctx);
    expect(r.status).toBe(200);
    expect(r.headers.get('content-type')).toBe('application/json; charset=utf-8');
    expect(r.headers.get('cache-control')).toBe('public, max-age=300');
    const body = await r.json<DataPayload>();
    expect(body.demo).toBe(true);
    expect(body.matches).toHaveLength(380);
  });

  it('com cópia no KV: devolve sem consultar a fonte', async () => {
    const spy = vi.spyOn(globalThis, 'fetch');
    const cached = { fetchedAt: Date.now() - 10 * MIN, matches: [] };
    const r = await getData(fakeEnv('t', cached).env, ctx);
    expect(await r.json()).toEqual(cached);
    expect(spy).not.toHaveBeenCalled();
  });

  it('fora de jogo: só fica desatualizada depois de 3 h sem conferir', async () => {
    const ok = { fetchedAt: Date.now() - 2 * HOUR, matches: [] };
    expect(await (await getData(fakeEnv('t', ok).env, ctx)).json()).toEqual(ok);
    const old = { fetchedAt: Date.now() - 3 * HOUR - MIN, matches: [] };
    expect(await (await getData(fakeEnv('t', old).env, ctx)).json()).toEqual({ ...old, stale: true });
  });

  it('ao vivo: fica desatualizada depois de 15 min sem conferir', async () => {
    const matches = [liveMatch()];
    const ok = { fetchedAt: Date.now() - 14 * MIN, matches };
    expect(await (await getData(fakeEnv('t', ok).env, ctx)).json()).toEqual(ok);
    const old = { fetchedAt: Date.now() - 16 * MIN, matches };
    expect(await (await getData(fakeEnv('t', old).env, ctx)).json()).toEqual({ ...old, stale: true });
  });

  it('cache-control: 10 s com jogo ao vivo, 300 s fora', async () => {
    const live = { fetchedAt: Date.now(), matches: [liveMatch()] };
    const idle = { fetchedAt: Date.now(), matches: [] };
    const rl = await getData(fakeEnv('t', live).env, ctx);
    const ri = await getData(fakeEnv('t', idle).env, ctx);
    expect(rl.headers.get('cache-control')).toBe('public, max-age=10');
    expect(ri.headers.get('cache-control')).toBe('public, max-age=300');
  });

  it('KV vazio: busca uma vez, enxuga e grava', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(fd));
    const { env, store } = fakeEnv('t');
    const body = await (await getData(env, ctx)).json<DataPayload>();
    await Promise.all(waits);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(body.matches[0]?.h.name).toBe('Grêmio');
    expect(JSON.parse(store.get(CACHE_KEY) ?? '')).toEqual(body);
  });

  it('KV vazio e fonte falha: 502', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('x', { status: 429 }));
    const r = await getData(fakeEnv('t').env, ctx);
    expect(r.status).toBe(502);
    expect(await r.json<DataError>()).toEqual({ error: 'football-data 429' });
  });
});

describe('slim', () => {
  it('guarda o minuto de jogo só quando ao vivo e informado', () => {
    const base = fd.matches[0];
    if (!base) throw new Error('missing fixture match');
    const out = slim({
      matches: [
        { ...base, id: 1, status: 'IN_PLAY', minute: 37 },
        { ...base, id: 2, status: 'IN_PLAY', minute: '45' },
        { ...base, id: 3, status: 'IN_PLAY', minute: null },
        { ...base, id: 4, status: 'FINISHED', minute: 90 },
      ],
    }).matches;
    expect(out.map((m) => m.min)).toEqual([37, 45, undefined, undefined]);
  });

  it('usa shortName ou name e o placar fullTime', () => {
    const m = slim(fd).matches[0];
    expect(m).toEqual({
      id: 1,
      md: 33,
      status: 'FINISHED',
      utc: '2026-11-01T19:00:00Z',
      h: { id: 1767, name: 'Grêmio', tla: 'FBP', crest: 'g.png' },
      a: { id: 6684, name: 'Internacional', tla: 'INT', crest: null },
      hs: 2,
      as: 1,
    });
  });

  it('ao vivo: prioriza fullTime, usa halfTime como fallback quando fullTime é null e preserva null se ambos faltarem', () => {
    const base = fd.matches[0];
    if (!base) throw new Error('missing fixture match');
    const raw: FdResponse = {
      matches: [
        {
          ...base,
          id: 10,
          status: 'IN_PLAY',
          score: { fullTime: { home: 1, away: 0 }, halfTime: { home: 0, away: 0 } },
        },
        {
          ...base,
          id: 11,
          status: 'PAUSED',
          score: { fullTime: { home: null, away: null }, halfTime: { home: 2, away: 1 } },
        },
        {
          ...base,
          id: 12,
          status: 'IN_PLAY',
          score: { fullTime: { home: null, away: null }, halfTime: { home: null, away: null } },
        },
        {
          ...base,
          id: 13,
          status: 'TIMED',
          score: { fullTime: { home: null, away: null }, halfTime: { home: 1, away: 0 } },
        },
      ],
    };
    const out = slim(raw).matches;
    expect(out.map((m) => [m.id, m.hs, m.as])).toEqual([
      [10, 1, 0],
      [11, 2, 1],
      [12, null, null],
      [13, null, null],
    ]);
  });
});
