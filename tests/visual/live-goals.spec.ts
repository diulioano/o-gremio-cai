import { expect, test } from '@playwright/test';
import { POLL_MS } from '../../src/domain/live';
import fixture from '../domain/fixtures/demo-payload.json' with { type: 'json' };

test.use({ reducedMotion: 'no-preference' });

for (const path of ['/', '/remo']) {
  test(`mostra o gol de outra partida em ${path}`, async ({ page }) => {
    const match = fixture.matches.find((m) => m.h.tla === 'SAO' && m.status === 'TIMED');
    if (!match) throw new Error('Partida de teste indisponível');

    let homeGoals = 0;
    await page.route('**/api/data', (route) =>
      route.fulfill({
        json: {
          ...fixture,
          matches: fixture.matches.map((m) =>
            m.id === match.id ? { ...m, status: 'IN_PLAY', hs: homeGoals, as: 0 } : m,
          ),
        },
      }),
    );
    await page.route('**/api/votes**', (route) => route.fulfill({ json: { open: false, total: 0 } }));
    await page.clock.install();
    await page.goto(path);
    await expect(page.getByText('Dados de demonstração', { exact: false })).toBeVisible();
    const banner = page.getByRole('status').filter({ hasText: 'GOL' });
    const stinger = page.getByText(`Rodada ${match.md} · Ao vivo`, { exact: true });
    await expect(stinger).toHaveCount(0);
    await expect(banner).toHaveCount(0);

    homeGoals = 1;
    await page.clock.fastForward(POLL_MS);
    await expect(stinger).toBeVisible();
    await expect(banner).toContainText('1×0');
    await expect(banner).toContainText(match.h.name);

    await page.clock.runFor(2500);
    await expect(stinger).toBeVisible();

    if (path === '/remo') {
      await banner.getByRole('button', { name: /São Paulo/ }).click();
      await expect(page.locator(`[data-match="${match.id}"]`)).toBeInViewport();
    }
  });
}
