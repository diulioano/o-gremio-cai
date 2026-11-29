// Áudio real de torcida (/gol-torcida.mp3, licença Mixkit livre) com fade-out suave e desbloqueio de autoplay.
import type { GoalTone } from '../../domain/live';

let crowdAudio: HTMLAudioElement | null = null;
let fadeInterval: ReturnType<typeof setInterval> | null = null;
let sharedCtx: AudioContext | null = null;

function getCrowdAudio(): HTMLAudioElement | null {
  try {
    if (!crowdAudio) {
      crowdAudio = new Audio('/gol-torcida.mp3');
      crowdAudio.preload = 'auto';
    }
    return crowdAudio;
  } catch {
    return null;
  }
}

function getCtx(): AudioContext | null {
  try {
    const win = window as {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    const AudioCtx = win.AudioContext ?? win.webkitAudioContext;
    if (!AudioCtx) return null;
    sharedCtx ??= new AudioCtx();
    if (sharedCtx.state === 'suspended') void sharedCtx.resume();
    return sharedCtx;
  } catch {
    return null;
  }
}

/** Desbloqueia áudio no primeiro gesto do usuário (exigência de autoplay em iOS/Chrome). */
export function unlockGoalAudio(): void {
  getCtx();
  getCrowdAudio();
}

/** Toca a gravação real de torcida de estádio (/gol-torcida.mp3) com fade-out limpo. */
export function playCrowdRoar(durationMs = 3400): void {
  const audio = getCrowdAudio();
  if (!audio) return;
  if (fadeInterval) {
    clearInterval(fadeInterval);
    fadeInterval = null;
  }
  try {
    audio.pause();
    audio.currentTime = 0;
    const peak = 0.65;
    audio.volume = peak;
    void audio.play().catch(() => {
      // navegador bloqueou autoplay antes de gesto do usuário
    });
    const fadeMs = 700;
    const startFadeAt = Math.max(200, durationMs - fadeMs);
    setTimeout(() => {
      const steps = 14;
      let step = 0;
      fadeInterval = setInterval(() => {
        step++;
        const nextVol = Math.max(0, peak * (1 - step / steps));
        audio.volume = nextVol;
        if (step >= steps) {
          if (fadeInterval) clearInterval(fadeInterval);
          fadeInterval = null;
          audio.pause();
        }
      }, fadeMs / steps);
    }, startFadeAt);
  } catch {
    // ambiente sem suporte a áudio
  }
}

/** Alerta curto e seco de transmissão para gol contra / entrada no Z4. */
export function playAlertSting(): void {
  const ctx = getCtx();
  if (!ctx || ctx.state === 'suspended') return;
  const now = ctx.currentTime;
  [293.66, 220].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    const t0 = now + i * 0.14;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.09, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.3);
  });
}

/** Som apropriado para cada tipo de gol. */
export function playGoalSound(tone: GoalTone, major: boolean): void {
  if (major && tone === 'good') {
    playCrowdRoar();
  } else if (major && tone === 'bad') {
    playAlertSting();
  }
}
