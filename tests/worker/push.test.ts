import { env } from 'cloudflare:workers';
import { expect, it, vi } from 'vitest';
import { deliverGoals, pushSettings } from '../../src/worker/push';

it('registra o dispositivo, envia o placar criptografado e remove a inscrição', async () => {
  const url = 'https://site.test/api/push';
  const keyResponse = await pushSettings(new Request(url), env);
  const { publicKey } = await keyResponse.json<{ publicKey: string }>();
  expect(publicKey).toHaveLength(87);
  const subscription = {
    endpoint: 'https://fcm.googleapis.com/fcm/send/demo',
    keys: { auth: 'AAAAAAAAAAAAAAAAAAAAAA', p256dh: publicKey },
  };
  const request = (method: string) =>
    new Request(url, {
      method,
      headers: { origin: 'https://site.test', 'content-type': 'application/json' },
      body: JSON.stringify(subscription),
    });
  expect((await pushSettings(request('POST'), env)).status).toBe(204);
  const now = Date.now();
  await env.DB.prepare('INSERT INTO push_pending VALUES (?,?,?,?)')
    .bind(subscription.endpoint, 1, '{"title":"Gol"}', now)
    .run();
  const send = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 201 }));
  try {
    await deliverGoals(env.DB, now);
    const call = send.mock.calls[0];
    expect(call?.[0]).toBe(subscription.endpoint);
    expect(new Headers(call?.[1]?.headers).get('content-encoding')).toBe('aes128gcm');
    expect(call?.[1]?.body).toBeInstanceOf(Uint8Array);
    expect(await env.DB.prepare('SELECT 1 FROM push_pending').first()).toBeNull();
    expect((await pushSettings(request('DELETE'), env)).status).toBe(204);
    expect(await env.DB.prepare('SELECT 1 FROM push_subscriptions').first()).toBeNull();
  } finally {
    send.mockRestore();
  }
});
