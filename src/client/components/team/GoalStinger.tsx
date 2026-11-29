import type { GoalEvent } from '../../../domain/live';
import { resolveClubVisual, type ClubVisual } from '../../../shared/teams';
import { GOAL_STINGER_MS } from '../../hooks/useLiveGoals';
import { BALL_INNER_SVG, PORTRAITS, PORTRAIT_INK } from '../../lib/clubArt';
import { cx } from '../../lib/cx';
import s from './GoalStinger.module.css';
import { GoalTakeover } from './GoalTakeover';

interface Props {
  event: GoalEvent | null;
  mobile: boolean;
}

function impactLabel(e: GoalEvent): string | null {
  if (e.zoneFlip === 'left-z4') return 'SAIU DO Z4';
  if (e.zoneFlip === 'entered-z4') return 'ENTROU NO Z4';
  if (e.deltaPct != null && e.deltaPct !== 0) {
    return `${e.deltaPct > 0 ? `+${e.deltaPct}` : `−${-e.deltaPct}`}% de queda`;
  }
  return null;
}

function TeamWing({
  name,
  club,
  away,
  scored,
}: {
  name: string;
  club: ClubVisual | null;
  away?: boolean;
  scored: boolean;
}) {
  const crest = (
    <div class={s.crestBadge}>
      {club ? (
        <svg viewBox="0 0 64 64">
          <g fill={PORTRAIT_INK} dangerouslySetInnerHTML={{ __html: PORTRAITS[club.mascot] }} />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: BALL_INNER_SVG }} />
      )}
    </div>
  );
  return (
    <div class={cx(s.wing, away ? s.wingAway : s.wingHome, scored && s.scorer)}>
      {!away && crest}
      <div class={s.teamBlock}>
        <span class={s.team}>{name}</span>
        {scored && <span class={s.goalTag}>● GOL</span>}
      </div>
      {away && crest}
    </div>
  );
}

function ScoreTile({ goals, scored }: { goals: number; scored: boolean }) {
  return (
    <div class={cx(s.tile, scored && s.tileScored)}>
      <span
        class={cx(s.digit, scored && s.digitNew)}
        style={scored ? { animation: 'digitRoll 0.42s cubic-bezier(.16,1,.3,1) 1.65s both' } : undefined}
      >
        {goals}
      </span>
    </div>
  );
}

/** Placar de transmissão de TV com vinheta do clube ocupando o placar inteiro. */
export function GoalStinger({ event, mobile }: Props) {
  if (!event) return null;
  const bad = event.tone === 'bad';
  const homeClub = resolveClubVisual(event.side === 'h' ? event.scorerId : null, event.homeName);
  const awayClub = resolveClubVisual(event.side === 'a' ? event.scorerId : null, event.awayName);
  const club = event.side === 'h' ? homeClub : awayClub;
  const sub = impactLabel(event);
  const prevHome = event.homeGoals - (event.side === 'h' ? event.goalsAdded : 0);
  const prevAway = event.awayGoals - (event.side === 'a' ? event.goalsAdded : 0);

  return (
    <div aria-hidden="true" class={cx(s.stage, bad ? s.bad : s.good, mobile && s.mobile)}>
      <div
        key={`${event.matchId}-${event.side}-${event.homeGoals}-${event.awayGoals}`}
        class={s.bar}
        style={{
          '--club': club?.color ?? '#90a4b8',
          '--home-c': homeClub?.color ?? '#64748b',
          '--away-c': awayClub?.color ?? '#64748b',
          animation: `tvBarIn ${GOAL_STINGER_MS}ms cubic-bezier(.16,1,.3,1) forwards`,
        }}
      >
        <div class={s.topStrip}>
          <span class={s.liveTag}>
            <span class={s.liveDot} />
            Rodada {event.round} · Ao vivo
          </span>
          {sub && <span class={s.impactPill}>{sub}</span>}
        </div>

        <div class={s.board}>
          <TeamWing name={event.homeName} club={homeClub} scored={event.side === 'h'} />
          <div class={s.scoreCenter}>
            <div class={s.scoreWindow}>
              <span class={s.previous} style={{ animation: 'stingerOldScore 240ms step-end' }}>
                {prevHome} : {prevAway}
              </span>
              <ScoreTile goals={event.homeGoals} scored={event.side === 'h'} />
              <span class={s.sep}>:</span>
              <ScoreTile goals={event.awayGoals} scored={event.side === 'a'} />
            </div>
          </div>
          <TeamWing name={event.awayName} club={awayClub} away scored={event.side === 'a'} />
        </div>

        <GoalTakeover club={club} scorerName={event.scorerName} bad={bad} />
        <div class={s.rail} style={{ animation: `tvRail ${GOAL_STINGER_MS}ms linear forwards` }} />
      </div>
    </div>
  );
}
