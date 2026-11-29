import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { HEARTBEAT_IDLE_MS, isLiveWindow, POLL_MS } from '../../domain/live';
import { prepare } from '../../domain/prepare';
import type { DataError, DataPayload } from '../../shared/api';
import type { Team } from '../../shared/teams';
import { loadCachedData, saveCachedData } from '../lib/storage';

/** Dados da API (com cópia no localStorage para quando cair a conexão) e um relógio de minuto em minuto. */
export function useMatchData(team: Team | null, onBeforeUpdate?: () => void) {
  const [raw, setRaw] = useState<DataPayload | null>(null);
  const [err, setErr] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  // o intervalo e o listener leem os dados mais recentes por aqui, sem recriar o efeito
  const rawRef = useRef<DataPayload | null>(null);
  const beforeRef = useRef(onBeforeUpdate);
  useEffect(() => {
    beforeRef.current = onBeforeUpdate;
  }, [onBeforeUpdate]);

  useEffect(() => {
    let lastAttempt = 0;
    let inFlight = false;
    const show = (d: DataPayload) => {
      if (rawRef.current) beforeRef.current?.();
      rawRef.current = d;
      setRaw(d);
    };
    const load = () => {
      if (inFlight) return;
      inFlight = true;
      lastAttempt = Date.now();
      fetch('/api/data', { cache: 'no-cache' })
        .then((r) => r.json() as Promise<DataPayload | DataError>)
        .then((d) => {
          if (!('matches' in d)) throw new Error('error' in d ? d.error : 'sem dados');
          show(d);
          setErr(!!d.stale);
          saveCachedData(d);
        })
        .catch(() => {
          setErr(true);
          // numa busca de atualização que falhou, segue com o que já está na tela
          if (rawRef.current) return;
          const d = loadCachedData();
          if (d) show(d);
        })
        .finally(() => {
          inFlight = false;
        });
    };
    load();
    const t = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (document.visibilityState !== 'visible') return;
      const data = rawRef.current;
      if (!data || isLiveWindow(data.matches, time) || time - lastAttempt >= HEARTBEAT_IDLE_MS) load();
    }, POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === 'visible') load();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);
  const P = useMemo(() => (raw ? prepare(raw, team) : null), [raw, team]);
  return { raw, err, now, P };
}
