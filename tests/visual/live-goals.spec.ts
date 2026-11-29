import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, expect, test } from '@playwright/test';

test('entrega o placar como notificação do sistema com a página fechada', async ({ viewport, baseURL }) => {
  if (!baseURL) throw new Error('Origem de teste ausente');
  const profile = test.info().outputPath('browser');
  await mkdir(join(profile, 'Default'), { recursive: true });
  await writeFile(
    join(profile, 'Default', 'Preferences'),
    JSON.stringify({
      profile: { content_settings: { exceptions: { notifications: { [baseURL + ',*']: { setting: 1 } } } } },
    }),
  );
  const context = await chromium.launchPersistentContext(profile, {
    channel: 'chromium',
    baseURL,
    viewport,
    permissions: ['notifications'],
  });
  try {
    const page = await context.newPage();
    await context.grantPermissions(['notifications'], { origin: baseURL });
    await page.goto('/remo');
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    const probe = await context.newPage();
    await probe.goto('/placar.svg');
    const cdp = await context.newCDPSession(probe);
    const registered = new Promise<string>((resolve) => {
      cdp.on('ServiceWorker.workerRegistrationUpdated', ({ registrations }) => {
        const worker = registrations.find((r) => r.scopeURL === baseURL + '/');
        if (worker) resolve(worker.registrationId);
      });
    });
    await cdp.send('ServiceWorker.enable');
    const registrationId = await registered;
    await page.close();
    const goal = { matchId: 42, title: 'Gol · São Paulo', body: 'São Paulo 1 × 0 Flamengo · 73′' };
    await cdp.send('ServiceWorker.deliverPushMessage', {
      origin: baseURL,
      registrationId,
      data: JSON.stringify(goal),
    });
    await expect
      .poll(() =>
        probe.evaluate(async () => {
          const reg = await navigator.serviceWorker.ready;
          return (await reg.getNotifications()).map((n) => [n.title, n.body, n.tag]);
        }),
      )
      .toContainEqual([goal.title, goal.body, 'gol-42']);
  } finally {
    await context.close();
  }
});

test('sininho do topo pergunta antes de pedir permissão', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Notification, 'requestPermission', { value: () => Promise.resolve('denied') });
  });
  for (const path of ['/', '/remo']) {
    await page.goto(path);
    const bell = page.getByRole('button', { name: 'Notificações de gol' });
    const dialog = page.getByRole('dialog', { name: 'Notificações de gol' });
    await bell.click();
    await expect(dialog).toContainText('Quer receber notificações de gol neste aparelho?');
    await dialog.getByRole('button', { name: 'Agora não' }).click();
    await expect(dialog).toBeHidden();
    await bell.click();
    await dialog.getByRole('button', { name: 'Sim, ativar' }).click();
    await expect(dialog.getByRole('status')).toContainText('permita notificações');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  }
});
