// "Tem jogo ao vivo?" e os prazos de frescor dos dados. O cron do Worker e a página usam a mesma regra.
// Ver specs/002-atualizacao-por-minuto/data-model.md.
import type { DataPayload, SlimMatch } from '../shared/api';

const MIN = 60_000;
/** a janela ao vivo abre 15 min antes do horário marcado */
export const LIVE_LEAD_MS = 15 * MIN;
/** e fecha 3 h depois, se a fonte não marcar o jogo como encerrado antes */
export const LIVE_TAIL_MS = 3 * 60 * MIN;
/** com dados iguais, grava no KV mesmo assim a cada 5 min (ao vivo) ou 60 min (fora), para provar que a fonte foi conferida */
export const HEARTBEAT_LIVE_MS = 5 * MIN;
export const HEARTBEAT_IDLE_MS = 60 * MIN;
/** idade a partir da qual os dados são marcados como desatualizados */
export const STALE_LIVE_MS = 15 * MIN;
export const STALE_IDLE_MS = 3 * 60 * MIN;
/** de quanto em quanto tempo a página aberta busca dados durante um jogo */
export const POLL_MS = MIN;

/** do apito inicial ao reinício: 45 min + acréscimos (~2) + intervalo (15), quando a fonte não informa o minuto */
const SECOND_HALF_OFFSET = 17;

/**
 * Relógio de um jogo ao vivo para o card: "37'", "45+'", "Intervalo", "90+'".
 * Usa o minuto da fonte projetado até `now`; sem ele, estima pelo horário de início.
 */
export function liveClock(
  g: { utc: string; paused: boolean; clock: { min: number; at: number } | null },
  now: number,
): string {
  if (g.paused) return 'Intervalo';
  let min: number;
  let firstHalf: boolean;
  if (g.clock) {
    min = g.clock.min + Math.max(0, Math.floor((now - g.clock.at) / MIN));
    firstHalf = g.clock.min <= 45;
  } else {
    const e = Math.floor((now - Date.parse(g.utc)) / MIN) + 1;
    firstHalf = e <= 45 + SECOND_HALF_OFFSET;
    min = firstHalf ? e : e - SECOND_HALF_OFFSET;
  }
  min = Math.max(1, min);
  if (firstHalf && min > 45) return "45+'";
  if (min > 90) return "90+'";
  return `${min}'`;
}

const PLAYING = new Set(['IN_PLAY', 'PAUSED', 'LIVE']);
const OVER = new Set(['FINISHED', 'AWARDED', 'POSTPONED', 'CANCELLED', 'SUSPENDED']);

export function isLiveWindow(matches: readonly SlimMatch[], now: number): boolean {
  return matches.some((m) => {
    if (PLAYING.has(m.status)) return true;
    if (OVER.has(m.status)) return false;
    const t = Date.parse(m.utc);
    return t - LIVE_LEAD_MS <= now && now <= t + LIVE_TAIL_MS;
  });
}

export type GoalTone = 'good' | 'bad' | 'neutral';

export interface GoalEvent {
  matchId: number;
  round: number;
  scorerId: number;
  scorerName: string;
  scorerCrest: string | null;
  side: 'h' | 'a';
  homeName: string;
  awayName: string;
  homeGoals: number;
  awayGoals: number;
  goalsAdded: number;
  /** o gol aconteceu no jogo do time da página */
  self: boolean;
  /** variação na % de queda do time da página em pontos percentuais (− ajuda, + piora) */
  deltaPct: number | null;
  /** variação na posição do time da página (+ subiu, − caiu) */
  deltaPos: number | null;
  /** o gol inverteu o veredito SIM/NÃO do time da página */
  zoneFlip: 'entered-z4' | 'left-z4' | null;
  tone: GoalTone;
}

export interface GoalStandingSnapshot {
  table: readonly { id: number }[];
  pct: Record<number, number>;
}

export interface GoalContext {
  gid: number | null;
  prevRes: GoalStandingSnapshot | null;
  nextRes: GoalStandingSnapshot | null;
}

function teamMetrics(res: GoalStandingSnapshot | null, gid: number | null) {
  if (!res || gid == null) return null;
  const idx = res.table.findIndex((t) => t.id === gid);
  if (idx < 0) return null;
  const pos = idx + 1;
  const z4 = pos > res.table.length - 4;
  return { pos, z4, pct: Math.round((res.pct[gid] ?? 0) * 100) };
}

/**
 * Detecta gols novos em jogos ao vivo entre dois payloads consecutivos, cruzando com a variação
 * no SimulationResult. Ignora carga inicial (prev == null) e recuo de placar (gol anulado pelo VAR).
 */
export function detectGoalEvents(
  prev: DataPayload | null,
  next: DataPayload | null,
  ctx?: GoalContext,
): GoalEvent[] {
  if (!prev || !next) return [];
  const before = new Map(prev.matches.map((m) => [m.id, m]));
  const gid = ctx?.gid ?? null;
  const p0 = teamMetrics(ctx?.prevRes ?? null, gid);
  const p1 = teamMetrics(ctx?.nextRes ?? null, gid);
  const deltaPct = p0 && p1 ? p1.pct - p0.pct : null;
  const deltaPos = p0 && p1 ? p0.pos - p1.pos : null;
  const zoneFlip: GoalEvent['zoneFlip'] =
    p0 && p1 && p0.z4 !== p1.z4 ? (p1.z4 ? 'entered-z4' : 'left-z4') : null;

  const rawEvents: {
    m: SlimMatch;
    side: 'h' | 'a';
    added: number;
    scorerId: number;
    scorerName: string;
    scorerCrest: string | null;
    self: boolean;
  }[] = [];
  for (const m of next.matches) {
    if (!PLAYING.has(m.status) || m.hs == null || m.as == null) continue;
    const old = before.get(m.id);
    if (old?.hs == null || old.as == null) continue;
    const self = gid != null && (m.h.id === gid || m.a.id === gid);
    if (m.hs > old.hs && m.h.id != null) {
      rawEvents.push({
        m,
        side: 'h',
        added: m.hs - old.hs,
        scorerId: m.h.id,
        scorerName: m.h.name,
        scorerCrest: m.h.crest,
        self,
      });
    }
    if (m.as > old.as && m.a.id != null) {
      rawEvents.push({
        m,
        side: 'a',
        added: m.as - old.as,
        scorerId: m.a.id,
        scorerName: m.a.name,
        scorerCrest: m.a.crest,
        self,
      });
    }
  }

  // Quando chegam múltiplos gols no mesmo poll e um deles é do jogo do time da página,
  // não atribuímos o delta agregado aos outros jogos simultâneos.
  const hasSelf = rawEvents.some((e) => e.self);
  const events: GoalEvent[] = rawEvents.map(({ m, side, added, scorerId, scorerName, scorerCrest, self }) => {
    const attributeImpact = self || (!hasSelf && rawEvents.length === 1);
    const dPct = attributeImpact ? deltaPct : null;
    const dPos = attributeImpact ? deltaPos : null;
    const flip = attributeImpact ? zoneFlip : null;
    let tone: GoalTone = 'neutral';
    if (gid != null) {
      if (scorerId === gid || flip === 'left-z4') tone = 'good';
      else if (self || flip === 'entered-z4') tone = 'bad';
      else if (dPct != null && dPct <= -2) tone = 'good';
      else if (dPct != null && dPct >= 2) tone = 'bad';
    }
    return {
      matchId: m.id,
      round: m.md,
      scorerId,
      scorerName,
      scorerCrest,
      side,
      homeName: m.h.name,
      awayName: m.a.name,
      homeGoals: m.hs as number,
      awayGoals: m.as as number,
      goalsAdded: added,
      self,
      deltaPct: dPct,
      deltaPos: dPos,
      zoneFlip: flip,
      tone,
    };
  });

  // prioridade: jogo do time da página primeiro, depois quem tem tom good/bad, depois ordem natural
  const rank = (e: GoalEvent) => (e.self ? 2 : e.tone !== 'neutral' ? 1 : 0);
  return events.sort((a, b) => rank(b) - rank(a));
}

/** Retorna os ids dos times que marcaram gol em jogos ao vivo entre dois payloads consecutivos. */
export function detectGoalTeams(prev: DataPayload | null, next: DataPayload | null): number[] {
  return detectGoalEvents(prev, next).map((e) => e.scorerId);
}
