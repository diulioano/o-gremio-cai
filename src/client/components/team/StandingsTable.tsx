import { libertadores2027 } from '../../../domain/libertadores';
import { pctLabel } from '../../../domain/format';
import type { SimulationResult } from '../../../domain/simulate';
import { cx } from '../../lib/cx';
import ty from '../../styles/type.module.css';
import { Skeleton } from '../common/Skeleton';
import rs from './StandingsRow.module.css';
import { StandingsRow, type RowView } from './StandingsRow';
import s from './StandingsTable.module.css';

interface Props {
  /** tabela exibida (com palpites, se houver); null enquanto carrega */
  res: SimulationResult | null;
  /** tabela real, para as setas de quanto cada time subiu ou caiu */
  real: SimulationResult | null;
  gid: number | null;
  isSim: boolean;
  failed: boolean;
  mobile: boolean;
  /** times que acabaram de marcar gol no polling ao vivo */
  goalTeams?: ReadonlySet<number>;
  muted?: boolean;
  onToggleMute?: () => void;
}

const PRE_LIBERTADORES = 'color-mix(in srgb, var(--accent) 45%, #06223a)';

function rows(
  res: SimulationResult,
  real: SimulationResult | null,
  gid: number | null,
  isSim: boolean,
  goalTeams?: ReadonlySet<number>,
): RowView[] {
  const realPos: Record<number, number> = {};
  real?.table.forEach((t, i) => (realPos[t.id] = i + 1));
  const n = res.table.length;
  const { groups, preliminary } = libertadores2027(res.table);
  return res.table.map((t, i) => {
    const pos = i + 1,
      z4 = pos > n - 4,
      p = res.pct[t.id] ?? 0;
    const dlt = (realPos[t.id] ?? pos) - pos;
    const self = t.id === gid;
    return {
      t,
      pos,
      self,
      z4Label: pos === n - 3,
      delta: isSim && dlt ? dlt : null,
      live: res.live[t.id] ?? null,
      goal: !!goalTeams?.has(t.id),
      zone: groups.has(t.id)
        ? 'var(--accent)'
        : preliminary.has(t.id)
          ? PRE_LIBERTADORES
          : z4
            ? 'var(--danger)'
            : 'transparent',
      bg: self
        ? 'color-mix(in srgb, var(--accent) 12%, var(--surface))'
        : z4
          ? 'color-mix(in srgb, var(--danger) 8%, var(--surface))'
          : i % 2
            ? 'color-mix(in srgb, var(--surface-2) 55%, var(--surface))'
            : 'var(--surface)',
      borderTop:
        pos === n - 3
          ? '2px dashed var(--danger)'
          : i
            ? '1px solid color-mix(in srgb, var(--line) 60%, transparent)'
            : 'none',
      pct: pctLabel(p, res.dec[t.id] ?? null),
      pctWidth: `${Math.round(p * 100)}%`,
      pctColor: p >= 0.5 ? 'var(--danger)' : p >= 0.15 ? 'var(--text)' : 'var(--text-muted)',
    };
  });
}

/** Classificação completa, com a faixa da zona, a % de queda e as setas do modo simulação. */
export function StandingsTable({
  res,
  real,
  gid,
  isSim,
  failed,
  mobile,
  goalTeams,
  muted,
  onToggleMute,
}: Props) {
  const hasLive = !!res && Object.keys(res.live).length > 0;
  const note = isSim
    ? hasLive
      ? 'Tabela simulada · ao vivo'
      : 'Tabela simulada'
    : hasLive
      ? 'Tabela ao vivo'
      : 'Tabela atual';
  return (
    <section id="classificacao" class={cx(s.section, mobile && s.mobile)}>
      <div class={ty.sectionHeader}>
        <h2 class={cx(ty.h2, mobile && ty.h2Mobile)}>Classificação</h2>
        <div class={s.headRight}>
          {hasLive && onToggleMute && (
            <button
              type="button"
              class={cx(s.muteBtn, muted && s.muted)}
              aria-pressed={!muted}
              aria-label={muted ? 'Ativar som de gol' : 'Silenciar som de gol'}
              title={muted ? 'Ativar som de gol' : 'Silenciar som de gol'}
              onClick={onToggleMute}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                {muted ? (
                  <path d="M23 9l-6 6M17 9l6 6" />
                ) : (
                  <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9.5 9.5 0 0 1 0 14" />
                )}
              </svg>
            </button>
          )}
          <span class={cx(ty.note, hasLive && s.liveNote)}>
            {hasLive && (
              <span class={s.liveDot} style={{ animation: 'livedot 1.2s ease-in-out infinite' }}></span>
            )}
            {note}
          </span>
        </div>
      </div>
      <div role="table" aria-label="Classificação do campeonato" class={s.table}>
        <div role="row" class={cx(rs.grid, mobile && rs.mobile, s.head)}>
          <span class={s.headPos}>Pos</span>
          <span>Clube</span>
          <span class={s.c}>P</span>
          {!mobile && (
            <>
              <span class={s.c}>J</span>
              <span class={s.c}>V</span>
              <span class={s.c}>E</span>
              <span class={s.c}>D</span>
            </>
          )}
          <span class={s.c}>SG</span>
          <span class={s.r}>% queda</span>
        </div>
        {!res ? (
          <div class={s.skeletons}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
              <Skeleton
                key={k}
                height="36px"
                margin="4px 0"
                radius="6px"
                background="var(--surface-2)"
                still={failed}
              />
            ))}
          </div>
        ) : (
          rows(res, real, gid, isSim, goalTeams).map((r) => (
            <StandingsRow key={r.t.id} r={r} mobile={mobile} />
          ))
        )}
      </div>
      <div class={s.legend}>
        <span class={s.key}>
          <span class={s.swatch} style={{ background: 'var(--accent)' }}></span>Libertadores · fase de grupos
        </span>
        <span class={s.key}>
          <span class={s.swatch} style={{ background: PRE_LIBERTADORES }}></span>Pré-Libertadores
        </span>
        <span class={s.key}>
          <span class={s.swatch} style={{ background: 'var(--danger)' }}></span>Z4 · rebaixamento
        </span>
      </div>
      <p class={ty.note}>
        Projeção para 2027. Se permanecer na Série A, o Grêmio vai à fase de grupos pela Copa do Brasil. Se
        cair, a vaga passa ao Brasileirão.
      </p>
    </section>
  );
}
