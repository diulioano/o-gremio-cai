import type { ClubVisual } from '../../../shared/teams';
import {
  BALL_INNER_SVG,
  clubPrintInner,
  NET_BALL_INNER,
  NET_MESH_PATH,
  PORTRAITS,
  PORTRAIT_INK,
  SIGNATURES,
} from '../../lib/clubArt';
import s from './GoalStinger.module.css';

interface Props {
  club: ClubVisual | null;
  scorerName: string;
  bad: boolean;
}

/** Camada que cobre o placar inteiro durante o gol com estampa, assinatura e mascote do clube. */
export function GoalTakeover({ club, scorerName, bad }: Props) {
  const sig = club ? SIGNATURES[club.mascot] : null;
  const portrait = club ? PORTRAITS[club.mascot] : null;

  return (
    <div class={s.takeover} style={{ animation: 'stingerWipe 2.15s both' }}>
      {club && (
        <svg
          class={s.clubPrint}
          viewBox="0 0 128 106"
          preserveAspectRatio="xMidYMin slice"
          dangerouslySetInnerHTML={{ __html: clubPrintInner(club.mascot) }}
        />
      )}
      {sig && (
        <svg
          class={s.signature}
          viewBox="0 0 320 64"
          preserveAspectRatio="none"
          style={{ '--entry-x': `${sig[1]}px`, '--entry-y': `${sig[2]}px`, '--turn': `${sig[3]}deg` }}
        >
          <path d={sig[0]} style={{ animation: 'stingerSig 920ms cubic-bezier(.18,.72,.22,1) 160ms both' }} />
          <g transform="translate(320 0) scale(-1 1)">
            <path
              class={s.sigEcho}
              d={sig[0]}
              style={{ animation: 'stingerSig 920ms cubic-bezier(.18,.72,.22,1) 240ms both' }}
            />
          </g>
        </svg>
      )}
      <div class={s.mascotWrap}>
        {portrait ? (
          <>
            <svg
              class={s.mascotSvg}
              viewBox="0 0 64 64"
              style={{ animation: `${bad ? 'stingerSlump' : 'stingerCameo'} 440ms ease-out 180ms backwards` }}
            >
              <g fill={PORTRAIT_INK} dangerouslySetInnerHTML={{ __html: portrait }} />
            </svg>
            <svg
              class={s.miniBall}
              viewBox="0 0 24 24"
              style={{ animation: 'stingerShot 600ms linear both' }}
              dangerouslySetInnerHTML={{ __html: BALL_INNER_SVG }}
            />
          </>
        ) : (
          <svg class={s.netSvg} viewBox="0 0 38 32">
            <path d="M5 4 H33 V28 H5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round" />
            <g class={s.netMesh} style={{ animation: 'netBulge 410ms ease-out 180ms both' }}>
              <path d={NET_MESH_PATH} stroke="rgba(255,255,255,0.45)" stroke-width="1.1" />
            </g>
            <g
              class={s.netBall}
              style={{ animation: 'stingerShot 600ms linear both' }}
              dangerouslySetInnerHTML={{ __html: NET_BALL_INNER }}
            />
          </svg>
        )}
      </div>
      <div class={s.lockup}>
        <span
          class={s.kicker}
          style={{ animation: 'stingerWord 320ms cubic-bezier(.16,1,.3,1) 510ms backwards' }}
        >
          GOL!
        </span>
        <strong class={s.clubName}>{scorerName}</strong>
      </div>
    </div>
  );
}
