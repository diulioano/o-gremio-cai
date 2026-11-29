import type { GoalEvent } from '../../../domain/live';
import { BALL_INNER_SVG } from '../../lib/clubArt';
import { cx } from '../../lib/cx';
import { Icon } from '../common/Icon';
import s from './GoalBanner.module.css';

interface Props {
  events: readonly GoalEvent[];
  pin: 'top' | 'bottom' | null;
  mobile: boolean;
  onGoMatch?: (matchId: number, round: number) => void;
  onDismiss: (matchId: number, side: 'h' | 'a') => void;
}

function impactText(e: GoalEvent): string | null {
  if (e.zoneFlip === 'left-z4') return 'Saiu do Z4';
  if (e.zoneFlip === 'entered-z4') return 'Entrou no Z4';
  if (e.deltaPct != null && e.deltaPct !== 0) {
    return `${e.deltaPct > 0 ? `+${e.deltaPct}` : `−${-e.deltaPct}`}% queda`;
  }
  return null;
}

/** Ticker horizontal de gol ao vivo (estilo Flashscore / GE), clicável para ir direto ao confronto. */
export function GoalBanner({ events, pin, mobile, onGoMatch, onDismiss }: Props) {
  if (!events.length) return null;
  const shown = events.slice(0, 2);
  const extra = events.length - shown.length;
  const Body = onGoMatch ? 'button' : 'div';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      class={cx(s.stack, pin === 'top' && s.belowPin, mobile && s.mobile)}
    >
      {shown.map((e, i) => {
        const major = e.self || e.zoneFlip != null;
        const impact = major || e.tone !== 'neutral' ? impactText(e) : null;
        return (
          <div
            key={`${e.matchId}-${e.side}`}
            class={cx(s.bar, e.tone === 'good' ? s.good : e.tone === 'bad' ? s.bad : s.neutral)}
            style={{ animation: 'toastin 0.24s cubic-bezier(.16,1,.3,1)' }}
          >
            <Body
              type={onGoMatch ? 'button' : undefined}
              class={s.body}
              onClick={
                onGoMatch &&
                (() => {
                  onGoMatch(e.matchId, e.round);
                  onDismiss(e.matchId, e.side);
                })
              }
            >
              <span class={s.badge}>{e.self && e.tone === 'bad' ? 'CONTRA' : 'GOL'}</span>
              <svg
                aria-hidden="true"
                class={s.ball}
                viewBox="0 0 24 24"
                style={{ animation: 'tickerSpin 0.55s cubic-bezier(.16,1,.3,1) both' }}
                dangerouslySetInnerHTML={{ __html: BALL_INNER_SVG }}
              />
              <span class={s.score}>
                <span class={cx(e.side === 'h' && s.scorer)}>{e.homeName}</span>{' '}
                <strong class={s.num}>
                  {e.homeGoals}×{e.awayGoals}
                </strong>{' '}
                <span class={cx(e.side === 'a' && s.scorer)}>{e.awayName}</span>
              </span>
              {impact && <span class={s.impact}>{impact}</span>}
              {i === shown.length - 1 && extra > 0 && <span class={s.extra}>+{extra}</span>}
            </Body>
            <button
              type="button"
              aria-label="Dispensar aviso de gol"
              class={s.close}
              onClick={() => {
                onDismiss(e.matchId, e.side);
              }}
            >
              <Icon name="close" size="15px" strokeWidth={2.4} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
