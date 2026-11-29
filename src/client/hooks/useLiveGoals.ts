import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { detectGoalEvents, type GoalTone } from '../../domain/live';
import type { SimulationResult } from '../../domain/simulate';
import type { DataPayload } from '../../shared/api';
import { playCrowdRoar, playGoalSound, unlockGoalAudio } from '../lib/goalAudio';

export const GOAL_STINGER_MS = 3150;
const FLASH_MS = 3200;
const MUTE_KEY = 'vaicair:mute';

function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export interface MatchGoalMark {
  side: 'h' | 'a';
  tone: GoalTone;
}

const EMPTY_TEAMS: ReadonlySet<number> = new Set();
const EMPTY_MATCHES: ReadonlyMap<number, MatchGoalMark> = new Map();

/** Detecta gols novos no polling ao vivo, coordena stinger central, destaques na tabela/confronto, toast e áudio. */
export function useLiveGoals(raw: DataPayload | null, gid: number | null, res: SimulationResult | null) {
  const prevRawRef = useRef<DataPayload | null>(null);
  const prevResRef = useRef<SimulationResult | null>(null);
  const [goalTeams, setGoalTeams] = useState<ReadonlySet<number>>(EMPTY_TEAMS);
  const [goalMatches, setGoalMatches] = useState<ReadonlyMap<number, MatchGoalMark>>(EMPTY_MATCHES);
  const [muted, setMuted] = useState(loadMuted);
  const mutedRef = useRef(muted);
  const clearTimersRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => () => clearTimersRef.current?.(), []);

  // Desbloqueia o AudioContext no primeiro toque/clique da página para o som poder tocar nos gols ao vivo
  useEffect(() => {
    const unlock = () => {
      unlockGoalAudio();
    };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      try {
        localStorage.setItem(MUTE_KEY, next ? '1' : '0');
      } catch {
        // storage indisponível
      }
      if (!next) playCrowdRoar(1600);
      return next;
    });
  }, []);

  useEffect(() => {
    const events = detectGoalEvents(prevRawRef.current, raw, {
      gid,
      prevRes: prevResRef.current,
      nextRes: res,
    });
    prevRawRef.current = raw;
    prevResRef.current = res;
    const lead = events[0];
    if (!lead) return;

    clearTimersRef.current?.();
    setGoalTeams(new Set(events.map((e) => e.scorerId)));
    setGoalMatches(new Map(events.map((e) => [e.matchId, { side: e.side, tone: e.tone }])));
    if (!mutedRef.current) playGoalSound(lead.tone, lead.self || lead.zoneFlip != null);

    const flashTimer = setTimeout(() => {
      setGoalTeams(EMPTY_TEAMS);
      setGoalMatches(EMPTY_MATCHES);
    }, FLASH_MS);
    clearTimersRef.current = () => {
      clearTimeout(flashTimer);
    };
  }, [raw, gid, res]);

  return { goalTeams, goalMatches, muted, toggleMute };
}
