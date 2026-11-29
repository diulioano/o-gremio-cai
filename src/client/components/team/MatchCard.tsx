import { when } from '../../../domain/format';
import { liveClock } from '../../../domain/live';
import { outcome, predictionFor, type Predictions, type Side } from '../../../domain/predictions';
import type { Match } from '../../../domain/prepare';
import type { TeamInfo } from '../../../domain/standings';
import type { MatchGoalMark } from '../../hooks/useLiveGoals';
import type { PredictionActions } from '../../hooks/usePredictions';
import { cx } from '../../lib/cx';
import { Crest } from '../common/Crest';
import { Icon } from '../common/Icon';
import s from './MatchCard.module.css';
import { OutcomePicker } from './OutcomePicker';
import { ScoreInput } from './ScoreInput';

interface Props {
  g: Match;
  home: TeamInfo;
  away: TeamInfo;
  gid: number | null;
  predictions: Predictions;
  actions: PredictionActions;
  /** a rodada tem jogos com e sem palpite */
  roundMissing: boolean;
  /** gol recém-marcado neste confronto (animação transitória) */
  goal?: MatchGoalMark | null;
  mobile: boolean;
  /** relógio da página (avança de minuto em minuto) */
  now: number;
}

function metaText(g: Match): string {
  const w = when(g.utc);
  if (g.status === 'fin') return `Encerrado · ${w.wd} ${w.d}/${w.m}`;
  if (g.postponed) return 'Adiado';
  return `${w.wd} ${w.d}/${w.m} · ${w.hm}`;
}

/** Um jogo da rodada: placar (passado) ou palpite (futuro). */
export function MatchCard({
  g,
  home,
  away,
  gid,
  predictions,
  actions,
  roundMissing,
  goal,
  mobile,
  now,
}: Props) {
  const p = predictionFor(predictions, g);
  const isFut = g.status === 'fut';
  const self = g.home === gid || g.away === gid;
  const goalToneClass = goal
    ? goal.tone === 'good'
      ? s.goalGood
      : goal.tone === 'bad'
        ? s.goalBad
        : s.goalNeutral
    : null;

  const line = (t: TeamInfo, side: Side) => {
    const scored = goal?.side === side;
    return (
      <div class={s.line}>
        <Crest team={t} size="24px" />
        <span class={cx(s.name, (t.id === gid || scored) && s.bold)}>{t.name}</span>
        {!isFut && (
          <span
            class={cx(s.score, scored && s.scoreGoal)}
            style={scored ? { animation: 'scorepop 0.55s cubic-bezier(.2,.8,.2,1)' } : undefined}
          >
            {side === 'h' ? g.homeGoals : g.awayGoals}
          </span>
        )}
        {isFut && (
          <ScoreInput
            name={t.name}
            value={p ? String(p[side]) : ''}
            picked={!!p}
            steppers={mobile}
            onStep={(d) => {
              actions.step(g.id, side, d);
            }}
            onInput={(text) => {
              actions.setValue(g.id, side, text);
            }}
          />
        )}
      </div>
    );
  };

  return (
    <div
      data-match={g.id}
      class={cx(
        s.card,
        mobile && s.mobile,
        self && s.self,
        goalToneClass,
        (!!p || (isFut && roundMissing)) && s.warn,
        isFut && !p && roundMissing && s.dashed,
      )}
      style={
        goal
          ? { animation: `${goal.tone === 'bad' ? 'goalflashBad' : 'goalflash'} 2.6s ease-out` }
          : undefined
      }
    >
      <div class={s.meta}>
        <div class={s.metaLeft}>
          {g.status === 'live' && (
            <>
              <span class={s.liveDot} style={{ animation: 'livedot 1.2s ease-in-out infinite' }}></span>
              <span class={s.live}>AO VIVO</span>
              <span class={s.clock} aria-label="Tempo de jogo">
                {liveClock(g, now)}
              </span>
            </>
          )}
          {goal && <span class={s.goalBadge}>GOL!</span>}
          {g.status !== 'live' && <span>{metaText(g)}</span>}
        </div>
        {p && (
          <div class={s.pickTag}>
            <span class={s.pickLabel}>{p.auto ? 'Sorteado' : 'Palpite'}</span>
            <button
              aria-label="Apagar palpite"
              class={s.remove}
              onClick={() => {
                actions.clear(g.id);
              }}
            >
              <Icon name="close" size="15px" strokeWidth={2.6} />
            </button>
          </div>
        )}
      </div>
      {line(home, 'h')}
      {line(away, 'a')}
      {isFut && (
        <OutcomePicker
          home={home.name}
          away={away.name}
          value={p ? outcome(p) : null}
          onPick={(o) => {
            actions.pick(g.id, o);
          }}
        />
      )}
    </div>
  );
}
