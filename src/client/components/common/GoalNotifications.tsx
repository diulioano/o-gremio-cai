import { useEffect, useState } from 'preact/hooks';
import styles from './StatusBar.module.css';
import { Icon } from './Icon';

export function GoalNotifications() {
  const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!supported) return;
    void (async () => {
      await navigator.serviceWorker.register('/goal-sw.js');
      const reg = await navigator.serviceWorker.ready;
      setEnabled(!!(await reg.pushManager.getSubscription()));
      setRegistration(reg);
    })().catch(() => {
      setMessage('Não foi possível preparar os alertas neste navegador.');
    });
  }, [supported]);

  async function toggle() {
    if (!registration || busy) return;
    setBusy(true);
    setMessage('');
    try {
      if (!enabled && (await Notification.requestPermission()) !== 'granted') {
        setMessage('Para receber gols, permita notificações nas configurações deste site.');
        return;
      }
      let sub = await registration.pushManager.getSubscription();
      if (!enabled && !sub) {
        const response = await fetch('/api/push');
        if (!response.ok) throw new Error();
        const key: unknown = await response.json();
        if (!key || typeof key !== 'object' || !('publicKey' in key) || typeof key.publicKey !== 'string')
          throw new Error();
        sub = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: key.publicKey,
        });
      }
      if (sub) {
        const response = await fetch('/api/push', {
          method: enabled ? 'DELETE' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sub),
        });
        if (!response.ok) {
          if (!enabled) await sub.unsubscribe();
          throw new Error();
        }
        if (enabled) await sub.unsubscribe();
      }
      setEnabled(!enabled);
      setMessage(enabled ? 'Notificações desativadas.' : 'Notificações ativadas neste aparelho.');
    } catch {
      setMessage('Não foi possível atualizar os alertas. Tente novamente.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        class={styles.bell}
        aria-label="Notificações de gol"
        title="Notificações de gol"
        popovertarget="alertas-de-gol"
        onClick={() => {
          if (registration) setMessage('');
        }}
      >
        <Icon name="bell" size="19px" strokeWidth={1.8} />
        {enabled && <span class={styles.activeDot} />}
      </button>
      <div
        id="alertas-de-gol"
        popover="auto"
        class={styles.panel}
        role="dialog"
        aria-label="Notificações de gol"
      >
        {supported ? (
          <>
            <strong>
              {enabled
                ? 'Quer desativar as notificações de gol?'
                : 'Quer receber notificações de gol neste aparelho?'}
            </strong>
            <div class={styles.choices}>
              <button type="button" disabled={busy || !registration} onClick={() => void toggle()}>
                {enabled ? 'Sim, desativar' : 'Sim, ativar'}
              </button>
              <button type="button" popovertarget="alertas-de-gol" popovertargetaction="hide">
                Agora não
              </button>
            </div>
          </>
        ) : (
          <strong>
            {/iPhone|iPad/i.test(navigator.userAgent)
              ? 'Para receber gols, adicione o site à Tela de Início e abra pelo ícone.'
              : 'Este navegador não oferece notificações de gol.'}
          </strong>
        )}
        {message && <p role="status">{message}</p>}
      </div>
    </>
  );
}
