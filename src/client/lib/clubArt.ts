// Arte vetorial flat-geométrica sem contorno dos 20 mascotes, estampas e assinaturas da Série A.
// Indexado apenas pelo identificador do mascote (a lista de clubes vive em src/shared/teams.ts).
import type { MascotKey } from '../../shared/teams';

export const PORTRAIT_INK = '#111923';

const LION_FACE = `<path fill="#ffc278" d="M17 22l6 2 9-4 10 4 6-2-2 12-4 10-10 8-10-8-4-10z"/>
  <path fill="#9a542e" d="m18 27 12 3-2 4-8-4zm28 0-12 3 2 4 8-4z"/>
  <path fill="#fff0cd" d="m22 38 10-5 10 5-4 6-6-1-6 1z"/>
  <path fill="#171c24" d="m27 35 5-2 5 2-5 5z"/>`;

/** Retratos geométricos facetados (viewBox 0 0 64 64) seguindo o estilo editorial original. */
export const PORTRAITS: Readonly<Record<MascotKey, string>> = {
  // 8 clubes originais preservados exatamente no estilo aprovado
  mosqueteiro: `<path fill="#1787bd" d="M4 61q4-13 19-17h16l18 17z"/>
    <path fill="#efbb91" d="M17 26h30l-3 17-10 9-12-7z"/>
    <path fill="#442f30" d="m19 29 12-2-2 5-8 1zm14 9q4-5 9-1l5-2q-2 9-14 5-7 5-12-1l4-2q4-2 8 1z"/>
    <path fill="#123953" d="m5 27 12-6 4-15 16 3 7 11 10 1-9 6-27 5z"/>
    <path fill="#32b9ee" d="m16 22 26-5 3 4-29 5z"/>
    <path fill="#f7ecce" d="M36 19Q43 2 60 2l-7 7 4-1q-7 8-21 11z"/>`,

  saci: `<path fill="#d92940" d="M4 61q4-13 20-18h16q13 4 19 18z"/>
    <path fill="#995735" d="M15 24q13-12 32-2l1 11 6 3-7 4q-4 13-17 12l-11-8-4-12z"/>
    <path fill="#ff4353" d="M11 25Q15 6 30 6q11-1 23 10l-9-1 4 8-16-4z"/>
    <path fill="#ad142d" d="m12 23 22-6 14 4-2 6-14-3-20 6z"/>
    <path fill="#291d21" d="m33 28 10-1-2 4-8 1z"/>
    <path fill="#fff0d2" d="m31 39 13-3q-4 10-13 3z"/>`,

  gaviao: `<path fill="#8e9ba9" d="m5 52 11-18-9 1 8-14-8 2 16-13 12 1 12 10-9 25-21 13 3-11z"/>
    <path fill="#f4efe3" d="m11 18 17-12 15 6 10 10-7 12-12 10-10 4 4-9-12 5 7-13-13 3 13-13z"/>
    <path fill="#d79530" d="m43 21 13 5q7 5-1 15 1-8-15-11z"/>
    <path fill="#17212d" d="m29 15 20 6-10 6-8-5 9 1z"/><circle cx="39" cy="21" r="2" fill="#ffbd54"/>`,

  biriba: `<path fill="#697786" d="M9 22 5 42q1 8 8 4l9-19 24 1 5 18q7 4 8-3l-2-22-12-7-26-1z"/>
    <path fill="#fff3dd" d="M14 24q3-15 18-15t17 15l-2 18-9 10-12-1-10-11z"/>
    <path fill="#25303c" d="M16 25q1-13 11-9l4 6-7 12-8-3z"/><circle cx="23" cy="24" r="2" fill="white"/><circle cx="39" cy="25" r="2.2" fill="#202931"/>
    <path fill="#202931" d="M25 33q7-4 14 0l-7 7z"/><path fill="#bd4150" d="M30 42h7q-1 9-6 5z"/>
    <path fill="#dee7ee" d="m15 45 17 8 16-9-6 13-11 5-13-9z"/><path fill="#202931" d="m32 52 1.5 3 3 .4-2.4 2 .6 3-2.7-1.5-2.7 1.5.6-3-2.4-2 3-.4z"/>`,

  'vovo-coxa': `<path fill="#178361" d="m5 61 8-13 16-6h9l16 10 5 9z"/><path fill="#eab88e" d="M16 23h31l-2 17-10 10-14-5-6-11z"/>
    <path fill="#258866" d="M11 21Q13 7 31 7q11 0 16 12l10 3-15 4-29 1z"/><path fill="#edf0cc" d="m14 21 33-3 3 3-36 4z"/>
    <path fill="none" stroke="#22312f" stroke-width="3" d="M17 30h3m0-1h10v6H20zm10 2h4m0-3h10v6H34z"/>
    <path fill="#fff6de" d="M18 43q7-11 15-6 6-5 13 1l4 1q-3 8-16 4-8 6-16 0z"/>`,

  'leao-barra': `<path fill="#a6172f" d="m6 18 13-4 4-9 9 5 13-6 1 10 12 4-5 10 6 7-9 3 2 10-12-1-8 13-9-10-12 1 2-12-9-4 7-8z"/>
    <path fill="#ef4651" d="m8 24 16-9-7 13-9 6zm35-9 12 5-8 10z"/>${LION_FACE}`,

  'leao-solar': `<path fill="#f5be38" d="m32 2 6 10 11-6 1 12 12 1-7 12 7 8-13 3-1 13-11-5-6 12-7-12-12 5 1-13-12-4 8-9-7-11 13-2 1-11 11 6z"/>
    ${LION_FACE}<path fill="#126949" d="m16 22 29-4 4 4-33 5z"/>`,

  'leao-azul': `<path fill="#4266af" d="M6 27q8-19 25-17 19-4 28 16l-5 3 5 9-8 1 2 8-10-1-10 13-10-8-12 1 3-11-8-3 5-6z"/>
    <path fill="#253a68" d="m8 36 16 5 8 14 13-16 11-5-7 12-16 14-14-9z"/>${LION_FACE}
    <path fill="#eec974" d="m17 10 10 4 5-12 6 11 10-6-4 14-24 2z"/>`,

  // 12 demais clubes da Série A desenhados na mesma linguagem geométrica sem contorno
  urubu: `<path fill="#c81e32" d="M5 61q5-13 19-17h16q13 4 19 17z"/>
    <path fill="#19202a" d="m9 54 17-7 22 2 10 12H5z"/>
    <path fill="#252e3d" d="m12 45 5-18-6-5 11-6-2-9 11 5 8-6 1 10 10 7-8 20-16 6z"/>
    <path fill="#46556b" d="m18 22 14-8 9 5-7 9-12 4z"/>
    <path fill="#eb9a28" d="m40 22 16 5q6 6-2 15 0-8-16-11z"/>
    <path fill="#10151d" d="m28 18 16 5-9 5-7-4z"/><circle cx="38" cy="22.5" r="2" fill="#ff5a5f"/>`,

  porco: `<path fill="#127848" d="M5 61q4-13 19-17h16q15 4 19 17z"/>
    <path fill="#edf5e1" d="m24 44 8 8 8-8h-4l-4 4-4-4z"/>
    <path fill="#df8f84" d="m11 13 13 6 8-3 8 3 13-6-4 14 4 9-8 12-13 6-13-6-8-12 4-9z"/>
    <path fill="#b56259" d="m13 36 8-8 3 14-3 6zm38 0-8-8-3 14 3 6z"/>
    <path fill="#0d5c37" d="m17 21 15-3 15 3-2 4-13-2-13 2z"/>
    <path fill="#2b1d21" d="m19 27 11 3-2 4-8-3zm26 0-11 3 2 4 8-3z"/>
    <path fill="#faf4dc" d="m16 42-3-9 6 5 2 6zm32 0 3-9-6 5-2 6z"/>
    <path fill="#c96b62" d="m24 35 8-3 8 3 2 7-10 5-10-5z"/>
    <path fill="#2b1d21" d="m28 38 3 1-1 4-3-2zm8 0-3 1 1 4 3-2z"/>`,

  raposao: `<path fill="#1954b5" d="M5 61q4-13 19-17h16q15 4 19 17z"/>
    <path fill="#153e8a" d="m13 6 13 12-10 9zm38 0-13 12 10 9z"/>
    <path fill="#93c5fd" d="m16 11 7 7-5 4zm32 0-7 7 5 4z"/>
    <path fill="#2b6ee8" d="m16 22 16-6 16 6 5 12-21 16-21-16z"/>
    <path fill="#f2f6fc" d="m11 34 12-2 9 13 9-13 12 2-9 11-12 7-12-7z"/>
    <path fill="#132342" d="m20 27 10 4-2 3-8-3zm24 0-10 4 2 3 8-3z"/>
    <circle cx="25" cy="29.5" r="1.6" fill="#ffd166"/><circle cx="39" cy="29.5" r="1.6" fill="#ffd166"/>
    <path fill="#132342" d="m28 42 4-2 4 2-4 5z"/>`,

  guerreirinho: `<path fill="#7d1935" d="M5 61q4-13 19-17h16q15 4 19 17z"/>
    <path fill="#126b4f" d="M21 44h22l4 17H17z"/><path fill="#f4efe2" d="M29 44h6v17h-6z"/>
    <path fill="#9e1f42" d="M16 22Q19 4 36 4q13 0 21 11l-8 2 3 5-20-3z"/>
    <path fill="#f5eedc" d="m19 20 18-7 13 5-4 4-15-3z"/>
    <path fill="#167c5b" d="m22 21 16-4 10 3-14 3z"/>
    <path fill="#b8c5d4" d="M18 22h28l2 16-9 11H25l-9-11z"/>
    <path fill="#8999ab" d="M32 22h14l2 16-9 11h-7z"/>
    <path fill="#e0ad41" d="m17 22 15 3 15-3-1 4-14 3-14-3z"/>
    <path fill="#17202b" d="m21 28 11 2 11-2-2 5h-6v13h-6V33h-6z"/>`,

  'super-homem': `<path fill="#d92638" d="M3 61q5-16 21-19h16q16 3 21 19z"/>
    <path fill="#145da0" d="M13 61q4-12 19-15 15 3 19 15z"/>
    <path fill="#f5f0e1" d="m32 48 7 5-3 7h-8l-3-7z"/><path fill="#d92638" d="m32 50 4 3-2 4h-4l-2-4z"/>
    <path fill="#ebb68c" d="M19 21h26l-2 17-11 9-11-9z"/>
    <path fill="#1e2430" d="m21 28 9 2-1 3-8-2zm22 0-9 2 1 3 8-2z"/>
    <path fill="#fff6e3" d="m26 38 12-1q-3 6-12 1z"/>
    <path fill="#17202e" d="M17 24q1-14 15-14t15 14l-13-4q3 4-1 7-4 1-3-3l2-3z"/>`,

  'santo-paulo': `<path fill="#f2c45a" d="M18 9q14-6 28 0l-3 2q-11-4-22 0zm0 0q14 5 28 0l-3-1.5q-11 3.5-22 0z"/>
    <path fill="#f2eee4" d="M5 61q4-13 19-17h16q15 4 19 17z"/>
    <path fill="#d92332" d="M12 50h40l2 4H10z"/><path fill="#181e26" d="M8 56h48l2 5H6z"/>
    <path fill="#dce3ec" d="M16 26q1-12 16-12t16 12z"/>
    <path fill="#ebb68d" d="M20 22h24l-2 15-10 7-10-7z"/>
    <path fill="#2b2120" d="m22 28 8 2-1 3-7-2zm20 0-8 2 1 3 7-2z"/>
    <path fill="#f7f4eb" d="M18 35q7-3 14 1 7-4 14-1l-3 11-11 7-11-7z"/>
    <path fill="#cfd8e3" d="m32 36 14-1-3 11-11 7z"/>`,

  'galo-doido': `<path fill="#171d26" d="M5 61q4-13 19-17h16q15 4 19 17z"/>
    <path fill="#f2eee4" d="M18 45h5v16h-5zm12-1h5v17h-5zm12 1h5v16h-5z"/>
    <path fill="#e02436" d="m16 22-3-10 9 4 2-11 9 8 9-6-2 11 7 2-11 6z"/>
    <path fill="#9aa6b5" d="m9 44 13-6-5 9 14-2-9 7z"/>
    <path fill="#f4efe3" d="m11 43 6-14-6-3 10-9 18 1 9 10-7 16-16 6z"/>
    <path fill="#c91b2c" d="m37 36 7 2q1 9-6 8-3-3-1-10z"/>
    <path fill="#f0ad2b" d="m39 23 17 4-11 8 10 3-16 2z"/>
    <path fill="#141b24" d="m28 20 14 4-8 5-7-3z"/><circle cx="36.5" cy="23.5" r="2" fill="#ffe066"/>`,

  almirante: `<path fill="#161d29" d="M5 61q4-13 19-17h16q15 4 19 17z"/>
    <path fill="#f4efe2" d="m16 61 20-17h9L25 61z"/>
    <path fill="#ebb68d" d="M19 24h26l-2 15-11 8-11-8z"/>
    <path fill="#18202c" d="m21 29 9 2-1 3-8-2zm22 0-9 2 1 3 8-2z"/>
    <path fill="#222b38" d="M18 35q7-2 14 2 7-4 14-2l-3 11-11 6-11-6z"/>
    <path fill="#e6bd53" d="M6 25Q14 7 32 7t26 18z"/>
    <path fill="#131a24" d="M8 26Q16 10 32 10t24 16q-24 3-48 0z"/>
    <path fill="#e02436" d="m32 13 3 4 4-3-3 4 3 4-4-3-3 4-3-4-4 3 3-4-3-4 4 3z"/>`,

  'toro-loko': `<path fill="#f2eee4" d="M5 61q4-13 19-17h16q15 4 19 17z"/>
    <path fill="#cf2334" d="M20 44h24l3 17H17z"/>
    <path fill="#f7eed2" d="M19 21Q8 18 10 6q4 9 13 9zm26 0q11-3 9-15-4 9-13 9z"/>
    <path fill="#d62839" d="m15 20 8-5h18l8 5-3 17-5 9-9 4-9-4-5-9z"/>
    <path fill="#941625" d="m15 20 6 5 2 16-5-4zm34 0-6 5-2 16 5-4z"/>
    <path fill="#241217" d="m19 25 11 4-2 4-9-3zm26 0-11 4 2 4 9-3z"/>
    <circle cx="25" cy="28.5" r="1.6" fill="#ffd166"/><circle cx="39" cy="28.5" r="1.6" fill="#ffd166"/>
    <path fill="#5e101b" d="m23 34 9-2 9 2-2 10H25z"/>
    <path fill="#f4be3b" d="M27 44h3l-1 4h6l-1-4h3q1 8-5 8t-5-8z"/>`,

  baleiao: `<path fill="#f4f1e6" d="M5 61q4-13 19-17h16q15 4 19 17z"/>
    <path fill="#1a2330" d="m24 44 8 8 8-8h-4l-4 4-4-4z"/>
    <path fill="#16202e" d="M14 36q1-21 18-22l4-9 2 9q12 3 12 22l-6 9-12 5-12-5z"/>
    <path fill="#31445c" d="M18 31q2-13 14-14-8 6-10 17z"/>
    <path fill="#f7f5ec" d="m19 25 9-3-2 5-8 1zm26 0-9-3 2 5 8 1zM18 36q14-6 28 0l-5 9-9 4-9-4z"/>
    <path fill="#16202e" d="m23 39 9 3 9-3-9 5z"/>`,

  furacao: `<path fill="#191e28" d="M5 61q4-13 19-17h16q15 4 19 17z"/>
    <path fill="#d62232" d="m14 61 16-16h7L21 61zm14 0 16-16h7L35 61z"/>
    <path fill="#212836" d="m18 44-5-13 6-14 27-12-5 9 9 4-3 14-9 13-12 3z"/>
    <path fill="#e62e3d" d="m14 27 32-16-8 9-22 11zm2 9 33-15-7 8-24 10zm6 8 25-11-6 7-17 6z"/>
    <path fill="#ffd166" d="m21 29 10 3-7 3zm23-1-10 4 7 2z"/>`,

  'indio-conda': `<path fill="#0b5230" d="M9 28Q11 6 32 5t23 23z"/>
    <path fill="#22a060" d="m32 4 5 16H27zm-13 4 9 13-7 3zm26 0-9 13 7 3z"/>
    <path fill="#f5f0de" d="m25 6 5 14-5 1zm14 0-5 14 5 1zM13 15l10 9-4 3zm38 0-10 9 4 3z"/>
    <path fill="#137a47" d="M5 61q4-13 19-17h16q15 4 19 17z"/>
    <path fill="#f2efe2" d="m25 44 7 7 7-7h-4l-3 3-3-3z"/>
    <path fill="#d48f64" d="M19 26h26l-3 15-10 8-10-8z"/>
    <path fill="#f5f0de" d="M18 21h28l-1 5H19z"/>
    <path fill="#137a47" d="m22 21 3 5h4l-3-5zm9 0 3 5h4l-3-5zm9 0 3 5h3l-3-5z"/>
    <path fill="#261a16" d="m21 29 9 2-1 3-8-2zm22 0-9 2 1 3 8-2z"/>
    <path fill="#22a060" d="m20 36 6 1-1 2.5-5-1zm24 0-6 1 1 2.5 5-1z"/>`,
};

/** Estampas originais de fundo (viewBox 0 0 128 106): [ground, pigment, thread, shapes, lines]. */
export const PRINTS: Readonly<Record<MascotKey, readonly [string, string, string, string, string]>> = {
  // 8 estampas originais preservadas exatamente
  mosqueteiro: [
    '#07567e',
    '#53c8f2',
    '#d8f4ff',
    'M-12 0h31l-48 112h-31zm59 0h36l-48 112H-1zm64 0h8l-48 112h-8z',
    'M24 0-24 112M88 0 40 112M94 0 46 112',
  ],
  saci: [
    '#85132a',
    '#ff4651',
    '#ffcdbc',
    'M-12 85Q22 16 132 4 52 25-12 113zm33 29Q69 47 150 30v13q-68 14-116 71z',
    'M-10 68Q38 3 130-2M44 112q42-54 99-61',
  ],
  gaviao: [
    '#232b37',
    '#83929e',
    '#f4eedc',
    'M-8 3 61 49 12 32l36 39L-8 49zm144 0L79 52l39-19-23 28 41-23z',
    'M-4 14 49 49M-6 56l48 28m92-67-44 36m44 0-26 18',
  ],
  biriba: [
    '#152237',
    '#546784',
    '#f2ebd7',
    'm15 9 4 11 12 1-10 7 3 12-9-7-10 6 4-12-9-7 12-1zm94 19 2 6 7 1-6 4 2 7-5-4-6 4 2-7-5-4 7-1z',
    'M-6 77Q11 9 105-8M-8 88Q20 12 127-8M26 113Q67 33 147 26',
  ],
  'vovo-coxa': [
    '#064d42',
    '#32ae82',
    '#e5f3c6',
    'M-8 67Q19 20 56 6 26 43-8 80zm43 49q22-56 94-96-46 54-75 96z',
    'M-5 92Q29 32 83-2M-3 103Q35 42 101-1M81 108q17-38 55-65',
  ],
  'leao-barra': [
    '#5c1425',
    '#f53648',
    '#ffbd9c',
    'm-9 88 21-44 35-32-19 39 10-4zm43-10L65 22 85 4 66 44l9-5zm44-4 22-52 25-20-16 37 8-5z',
    'm-6 65 26-42m32 34 29-49m14 57 26-45',
  ],
  'leao-solar': [
    '#806223',
    '#fac841',
    '#fff1ad',
    'M93 78-9 6V-8zm0 0L39-8h16zm0 0L83-7h15zm0 0 33-86h16zm0 0 50-40v16z',
    'M38 78a55 55 0 1 1 110 0M30 78a63 63 0 1 1 126 0',
  ],
  'leao-azul': [
    '#152f60',
    '#476eb4',
    '#a9d3ed',
    'M-8 26q35-30 68-9t77-10v12Q91 50 58 28T-8 39zm0 36q36-32 72-9t76-12v13q-42 32-78 11T-8 74z',
    'M-8 46q35-28 69-7t79-12M-8 84q36-30 71-8t76-12',
  ],

  // 12 demais clubes na mesma paleta serigrafada
  urubu: [
    '#4f0f1d',
    '#df2938',
    '#ffc9b8',
    'M-10 16 62 4 44 26-10 36zm68 58L142 36v24L76 96zm-70 8 56-18-12 24-44 6z',
    'M-8 44 138 14M-6 86 140 52',
  ],
  porco: [
    '#084c30',
    '#249f63',
    '#e2f5cb',
    'M-10 24 48-6l16 28-54 30zm94-12L142-6l12 34-58 24zM24 106l40-36 40 36z',
    'M-6 42 64 2l70 40M14 108l50-44 50 44',
  ],
  raposao: [
    '#0d2d6b',
    '#3b82f6',
    '#dbeafe',
    'M-10 96 74-8h24L14 96zm78 16L136 8h20L88 112zm-44-90 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1zm86 14 2 5 6 1-4 4 1 5-5-3-5 3 1-5-4-4 6-1z',
    'M-6 106 86-6M56 112 140 8',
  ],
  guerreirinho: [
    '#4d1227',
    '#167958',
    '#f3e7c9',
    'M-12 0h46L-4 112h-36zm98 0h52l-38 112H48z',
    'M36 0-2 112M84 0 46 112M46 0 8 112',
  ],
  'super-homem': [
    '#0c3b75',
    '#df2938',
    '#f4f1e6',
    'M-12 96 90-8h28L16 96zm74 16L146 18v26l-56 68z',
    'M-8 82 80-8M30 108 134 4M54 112l84-84',
  ],
  'santo-paulo': [
    '#211c21',
    '#d92332',
    '#f5efe2',
    'M-10 14h148v15H-10zm0 64h148v13H-10zM92-8h30L74 112H44z',
    'M-10 34h148M-10 73h148M88-8 40 112',
  ],
  'galo-doido': [
    '#181e27',
    '#5c697a',
    '#f4efe2',
    'M4 0h18v112H4zm44 0h16v112H48zm42 0h20v112H90z',
    'M26 0v112M68 0v112M114 0v112M-8 88 136 18',
  ],
  almirante: [
    '#141c2b',
    '#46556b',
    '#f4efe2',
    'M-12 92 106-8h32L20 92zm112-70 4 6 6-4-4 6 4 6-6-4-4 6-4-6-6 4 4-6-4-6 6 4z',
    'M-12 86 100-8M26 98 146-2',
  ],
  'toro-loko': [
    '#54111e',
    '#e63546',
    '#ffe4b5',
    'M-10 54Q28 6 68 28 34 26-10 74zm148 0Q100 6 60 28q34-2 78 46z',
    'M-8 82Q34 24 64 42q30-18 72 40M18 106a46 46 0 0 1 92 0',
  ],
  baleiao: [
    '#111d2e',
    '#4d627d',
    '#eef4fa',
    'M-10 70q38-34 76-8t74-14v58H-10zm22-56L62-8h24L36 14z',
    'M-10 60q38-32 76-6t74-14M-10 86q38-28 76-4t74-12',
  ],
  furacao: [
    '#22131c',
    '#df2638',
    '#ffb8b8',
    'M-8 62 78-6h20L6 68zm18 22 86-68h18L28 90zm22 20 82-65h16l-82 65z',
    'M-4 52 70-6M14 78l86-68M36 98l86-68',
  ],
  'indio-conda': [
    '#07472a',
    '#209c5c',
    '#e9f5c9',
    'M-8 88 28 12l16 24-34 62zm98-64 34-28-8 46-32 24zm-42 88 16-48 16 48z',
    'M-4 96 42 8m88 88L84 8M18 104l46-88 46 88',
  ],
};

/** Traços cinéticos no placar (viewBox 0 0 320 64): [path, entryX, entryY, turnDeg]. */
export const SIGNATURES: Readonly<Record<MascotKey, readonly [string, number, number, number]>> = {
  mosqueteiro: ['M3 53 69 9 20 50 M45 41l10 12', -45, 22, -12],
  saci: ['M8 48q31-44 51-26-22-3-32 18 21-9 36-4', -12, 30, 18],
  gaviao: ['M3 10l26 33 34-22-28 8-9-11 24 5', -36, -24, -20],
  biriba: ['M36 8l6 14 15 2-11 10 3 15-13-8-13 8 3-15-11-10 15-2z', 0, -16, -40],
  'vovo-coxa': [
    'M9 31h9m0-3a9 9 0 1 0 18 0 9 9 0 1 0-18 0m18 0q4-5 8 0a9 9 0 1 0 18 0 9 9 0 1 0-18 0',
    -33,
    0,
    14,
  ],
  'leao-barra': ['M18 49 36 12 M31 52l18-37 M45 50l15-31', -22, 24, -9],
  'leao-solar': [
    'M34 11v10 M14 19l8 8 M7 35h12 M15 51l8-8 M34 49v10 M46 43l8 8 M49 35h12 M45 25l9-8',
    0,
    0,
    -85,
  ],
  'leao-azul': ['M4 31q8-9 16 0t16 0 16 0 16 0 M4 43q8-9 16 0t16 0 16 0 16 0', -48, 5, 0],
  urubu: ['M6 20l26 22 28-22 M12 36l20 16 22-16', -32, -20, -14],
  porco: ['M8 44 46 16l-10 22 32-16', -40, 14, -8],
  raposao: ['M12 48 58 14 M24 14l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z', -36, 18, -16],
  guerreirinho: ['M8 50Q32 8 66 18L24 48', -38, 16, -15],
  'super-homem': ['M6 54 64 10 M18 56 72 16', -44, 26, -10],
  'santo-paulo': ['M10 24h54 M10 34h54 M10 44h54', -48, 0, 0],
  'galo-doido': ['M8 48l18-32 10 22 20-26 8 24', -34, 18, -14],
  almirante: ['M8 52 64 12 M34 18v28 M20 32h28', -38, 22, -12],
  'toro-loko': ['M10 46Q20 14 40 20 M62 46Q52 14 32 20', 0, 24, 0],
  baleiao: ['M6 42q18-28 38-6t26-14', -42, 16, -8],
  furacao: ['M8 46 48 12 M18 52 58 18 M28 56 68 22', -38, 20, -12],
  'indio-conda': ['M6 34h58m-14-12 14 12-14 12', -52, 0, 0],
};

export const BALL_INNER_SVG = `<circle cx="12" cy="12" r="10.5" fill="#f8fafc" stroke="#0c1118" stroke-width="2"/><polygon points="12,6.2 16.5,9.5 14.8,14.8 9.2,14.8 7.5,9.5" fill="#0c1118"/><path d="M12 1.8V6.2M16.5 9.5l4.4-1.5M14.8 14.8l2.8 4.4M9.2 14.8l-2.8 4.4M7.5 9.5L3.1 8" stroke="#0c1118" stroke-width="1.5" stroke-linecap="round"/>`;

export const NET_MESH_PATH = 'M12 4 V28 M19 4 V28 M26 4 V28 M5 12 H33 M5 20 H33';
export const NET_BALL_INNER = `<circle cx="20" cy="16" r="7.5" fill="#fff" stroke="#0c1118" stroke-width="1.8"/><polygon points="20,12 23.2,14.3 22,18 18,18 16.8,14.3" fill="#0c1118"/>`;

export function clubPrintInner(mascot: MascotKey): string {
  const [ground, pigment, thread, shapes, lines] = PRINTS[mascot];
  return `<rect width="128" height="106" fill="${ground}"/><path fill="${pigment}" d="${shapes}"/><path fill="none" stroke="${thread}" stroke-opacity="0.58" stroke-width="0.85" d="${lines}"/>`;
}
