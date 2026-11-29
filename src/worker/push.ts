import { buildPushPayload } from '@block65/webcrypto-web-push';
import { detectGoalEvents } from '../domain/live';
import type { DataPayload } from '../shared/api';

interface Identity {
  publicKey: string;
  privateKey: string;
}

async function identity(db: D1Database): Promise<Identity> {
  const read = db.prepare('SELECT publicKey, privateKey FROM push_identity WHERE id = 1');
  const existing = await read.first<Identity>();
  if (existing) return existing;
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, [
    'sign',
    'verify',
  ]);
  if (!('publicKey' in pair)) throw new Error('Par de chaves indisponível');
  const raw = await crypto.subtle.exportKey('raw', pair.publicKey);
  const jwk = await crypto.subtle.exportKey('jwk', pair.privateKey);
  if (!(raw instanceof ArrayBuffer) || !('d' in jwk) || !jwk.d) throw new Error('Chave inválida');
  const publicKey = btoa(String.fromCharCode(...new Uint8Array(raw)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
  await db.prepare('INSERT OR IGNORE INTO push_identity VALUES (1, ?, ?)').bind(publicKey, jwk.d).run();
  const saved = await read.first<Identity>();
  if (!saved) throw new Error('Identidade Web Push indisponível');
  return saved;
}

function validEndpoint(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 2048 || !URL.canParse(value)) return false;
  const u = new URL(value);
  return (
    u.protocol === 'https:' &&
    !u.port &&
    !u.username &&
    !u.password &&
    /^(fcm\.googleapis\.com|(?:[a-z0-9-]+\.)*push\.apple\.com|(?:[a-z0-9-]+\.)*push\.services\.mozilla\.com|(?:[a-z0-9-]+\.)*notify\.windows\.com)$/.test(
      u.hostname,
    )
  );
}

export async function pushSettings(req: Request, env: Env): Promise<Response> {
  if (req.method === 'GET') return Response.json({ publicKey: (await identity(env.DB)).publicKey });
  if (req.method !== 'POST' && req.method !== 'DELETE') return new Response(null, { status: 405 });
  if (
    req.headers.get('origin') !== new URL(req.url).origin ||
    !req.headers.get('content-type')?.startsWith('application/json')
  )
    return new Response(null, { status: 403 });
  const input: unknown = await req.json().catch(() => null);
  if (!input || typeof input !== 'object' || !('endpoint' in input) || !validEndpoint(input.endpoint))
    return new Response(null, { status: 400 });
  if (req.method === 'DELETE') {
    await env.DB.prepare('DELETE FROM push_subscriptions WHERE endpoint = ?').bind(input.endpoint).run();
  } else {
    const keys = 'keys' in input && input.keys;
    if (
      !keys ||
      typeof keys !== 'object' ||
      !('auth' in keys) ||
      typeof keys.auth !== 'string' ||
      !/^[\w-]{22}$/.test(keys.auth) ||
      !('p256dh' in keys) ||
      typeof keys.p256dh !== 'string' ||
      !/^[\w-]{87}$/.test(keys.p256dh)
    )
      return new Response(null, { status: 400 });
    try {
      const point = Uint8Array.from(atob(keys.p256dh.replaceAll('-', '+').replaceAll('_', '/')), (c) =>
        c.charCodeAt(0),
      );
      await crypto.subtle.importKey('raw', point, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    } catch {
      return new Response(null, { status: 400 });
    }
    await env.DB.prepare(
      'INSERT INTO push_subscriptions VALUES (?,?,?) ON CONFLICT(endpoint) DO UPDATE SET auth=excluded.auth, p256dh=excluded.p256dh',
    )
      .bind(input.endpoint, keys.p256dh, keys.auth)
      .run();
  }
  return new Response(null, { status: 204 });
}

export async function queueGoals(db: D1Database, before: DataPayload | null, after: DataPayload) {
  const events = detectGoalEvents(before, after);
  const ids = new Set(events.map((e) => e.matchId));
  for (const id of ids) {
    const match = after.matches.find((m) => m.id === id);
    if (!match) continue;
    const scorers = events.filter((e) => e.matchId === id).map((e) => e.scorerName);
    const message = JSON.stringify({
      matchId: id,
      title: 'Gol · ' + scorers.join(' e '),
      body: `${match.h.name} ${String(match.hs)} × ${String(match.as)} ${match.a.name}${match.min ? ' · ' + String(match.min) + '′' : ''}`,
    });
    await db
      .prepare('INSERT OR REPLACE INTO push_pending SELECT endpoint, ?, ?, ? FROM push_subscriptions')
      .bind(id, message, after.fetchedAt)
      .run();
  }
}

interface Delivery {
  endpoint: string;
  matchId: number;
  message: string;
  updated: number;
  p256dh: string;
  auth: string;
}

export async function deliverGoals(db: D1Database, now: number) {
  await db
    .prepare('DELETE FROM push_pending WHERE updated < ?')
    .bind(now - 300_000)
    .run();
  const { results } = await db
    .prepare('SELECT * FROM push_pending JOIN push_subscriptions USING(endpoint) ORDER BY updated')
    .all<Delivery>();
  if (!results.length) return;
  const vapid = { ...(await identity(db)), subject: 'https://vaicair.diuliano.com' };
  for (const row of results) {
    try {
      const payload = await buildPushPayload(
        { data: row.message, options: { ttl: 120, urgency: 'high' } },
        { endpoint: row.endpoint, keys: row, expirationTime: null },
        vapid,
      );
      const res = await fetch(row.endpoint, { ...payload, redirect: 'manual' });
      if (res.status === 410 || res.status === 404) {
        await db
          .prepare('DELETE FROM push_subscriptions WHERE endpoint = ? AND auth = ?')
          .bind(row.endpoint, row.auth)
          .run();
      } else if (res.ok || res.status === 400) {
        await db
          .prepare('DELETE FROM push_pending WHERE endpoint=? AND matchId=? AND updated=?')
          .bind(row.endpoint, row.matchId, row.updated)
          .run();
      }
    } catch {
      console.warn('Entrega Web Push pendente');
    }
  }
}
