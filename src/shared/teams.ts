// Fonte única dos times da briga contra a queda: o Worker usa para rotas e títulos, o cliente para o visual.
// Os times são os que ainda brigavam contra a queda na 33ª rodada de 2026, menos o Vasco, que saiu da lista depois de escapar.
// O time é achado pelo id da API (as siglas mudam e se repetem: Coritiba e Corinthians são COR); code só para os dados de demonstração.
// Escudos em public/<slug>.svg: o PNG da API tem só 70px. Grêmio, Inter, Vitória, Mirassol e Remo vêm do Wikimedia Commons;
// os outros são o SVG da API, sem o quadrado branco de fundo.
// accent nunca é vermelho nem verde: essas cores são do SIM/NÃO e do Z4. A cor do clube vai no halo e nas listras.

export interface Team {
  id: number;
  code: string;
  art: 'O' | 'A';
  name: string;
  accent: string;
  halo: string;
  bg: string;
}

const W = '#E6EAF0';

export const TEAMS = {
  gremio: {
    art: 'O',
    name: 'Grêmio',
    code: 'GRE',
    id: 1767,
    accent: '#1A9BE0',
    halo: '#1A9BE0',
    bg: 'repeating-linear-gradient(90deg,#1A9BE0 0 26px,#000 26px 52px,#fff 52px 55px,#000 55px 81px)',
  },
  inter: {
    art: 'O',
    name: 'Inter',
    code: 'INT',
    id: 6684,
    accent: W,
    halo: '#E5050F',
    bg: 'repeating-linear-gradient(90deg,#E5050F 0 40px,#fff 40px 46px)',
  },
  corinthians: {
    art: 'O',
    name: 'Corinthians',
    code: 'COR',
    id: 1779,
    accent: W,
    halo: W,
    bg: 'repeating-linear-gradient(90deg,#fff 0 26px,#000 26px 52px)',
  },
  botafogo: {
    art: 'O',
    name: 'Botafogo',
    code: 'BOT',
    id: 1770,
    accent: W,
    halo: W,
    bg: 'repeating-linear-gradient(90deg,#fff 0 30px,#000 30px 60px)',
  },
  coritiba: {
    art: 'O',
    name: 'Coritiba',
    code: 'CFC',
    id: 4241,
    accent: W,
    halo: W,
    bg: 'repeating-linear-gradient(180deg,#00544D 0 30px,#fff 30px 36px)',
  },
  vitoria: {
    art: 'O',
    name: 'Vitória',
    code: 'VIT',
    id: 1782,
    accent: W,
    halo: '#E30613',
    bg: 'repeating-linear-gradient(180deg,#E30613 0 40px,#000 40px 80px)',
  },
  mirassol: {
    art: 'O',
    name: 'Mirassol',
    code: 'MIR',
    id: 4364,
    accent: W,
    halo: '#FFE000',
    bg: 'repeating-linear-gradient(90deg,#FFE000 0 30px,#000 30px 60px)',
  },
  remo: {
    art: 'O',
    name: 'Remo',
    code: 'REM',
    id: 4287,
    accent: '#7FA6FF',
    halo: '#4F7DFF',
    bg: 'repeating-linear-gradient(90deg,#1F3E8C 0 30px,#000 30px 60px)',
  },
} as const satisfies Record<string, Team>;

export type TeamSlug = keyof typeof TEAMS;

export const TEAM_SLUGS = Object.keys(TEAMS) as TeamSlug[];

export const isTeamSlug = (s: string | undefined | null): s is TeamSlug =>
  s != null && Object.prototype.hasOwnProperty.call(TEAMS, s);

export const ask = (t: Pick<Team, 'art' | 'name'>): string => `${t.art} ${t.name} cai?`;

/**
 * Outros clubes: correções do que a football-data.org manda, pelo id.
 * O Athletico vem como "Paranaense" e com o escudo antigo (o redondo, trocado em 2018);
 * public/athletico.svg é o de 2019 (domínio público, Wikimedia Commons) com contorno branco para o fundo escuro.
 */
export const CLUB_FIXES: Readonly<Record<number, { name: string; crest: string }>> = {
  1768: { name: 'Athletico-PR', crest: '/athletico.svg' },
};

export type MascotKey =
  | 'mosqueteiro'
  | 'saci'
  | 'gaviao'
  | 'biriba'
  | 'vovo-coxa'
  | 'leao-barra'
  | 'leao-solar'
  | 'leao-azul'
  | 'urubu'
  | 'porco'
  | 'raposao'
  | 'guerreirinho'
  | 'super-homem'
  | 'santo-paulo'
  | 'galo-doido'
  | 'almirante'
  | 'toro-loko'
  | 'baleiao'
  | 'furacao'
  | 'indio-conda';

export interface ClubVisual {
  slug: string;
  name: string;
  mascot: MascotKey;
  mascotName: string;
  color: string;
}

export const SERIE_A_VISUALS: readonly ClubVisual[] = [
  { slug: 'gremio', name: 'Grêmio', mascot: 'mosqueteiro', mascotName: 'Mosqueteiro', color: '#1A9BE0' },
  { slug: 'inter', name: 'Internacional', mascot: 'saci', mascotName: 'Saci', color: '#E5050F' },
  { slug: 'corinthians', name: 'Corinthians', mascot: 'gaviao', mascotName: 'Gavião', color: '#94A3B8' },
  { slug: 'botafogo', name: 'Botafogo', mascot: 'biriba', mascotName: 'Biriba', color: '#CBD5E1' },
  { slug: 'coritiba', name: 'Coritiba', mascot: 'vovo-coxa', mascotName: 'Vovô Coxa', color: '#00A87E' },
  { slug: 'vitoria', name: 'Vitória', mascot: 'leao-barra', mascotName: 'Leão da Barra', color: '#E30613' },
  { slug: 'mirassol', name: 'Mirassol', mascot: 'leao-solar', mascotName: 'Leão Solar', color: '#FACC15' },
  { slug: 'remo', name: 'Remo', mascot: 'leao-azul', mascotName: 'Leão Azul', color: '#4F7DFF' },
  { slug: 'flamengo', name: 'Flamengo', mascot: 'urubu', mascotName: 'Urubu', color: '#E11D2A' },
  { slug: 'palmeiras', name: 'Palmeiras', mascot: 'porco', mascotName: 'Gobatto', color: '#16A34A' },
  { slug: 'cruzeiro', name: 'Cruzeiro', mascot: 'raposao', mascotName: 'Raposão', color: '#2563EB' },
  {
    slug: 'fluminense',
    name: 'Fluminense',
    mascot: 'guerreirinho',
    mascotName: 'Guerreirinho',
    color: '#9F1239',
  },
  { slug: 'bahia', name: 'Bahia', mascot: 'super-homem', mascotName: 'Super-Homem', color: '#0284C7' },
  { slug: 'saopaulo', name: 'São Paulo', mascot: 'santo-paulo', mascotName: 'Santo Paulo', color: '#DC2626' },
  {
    slug: 'atleticomg',
    name: 'Atlético-MG',
    mascot: 'galo-doido',
    mascotName: 'Galo Doido',
    color: '#E2E8F0',
  },
  { slug: 'vasco', name: 'Vasco', mascot: 'almirante', mascotName: 'Almirante', color: '#CBD5E1' },
  { slug: 'bragantino', name: 'Bragantino', mascot: 'toro-loko', mascotName: 'Toro Loko', color: '#EF4444' },
  { slug: 'santos', name: 'Santos', mascot: 'baleiao', mascotName: 'Baleião', color: '#E2E8F0' },
  { slug: 'athletico', name: 'Athletico-PR', mascot: 'furacao', mascotName: 'Furacão', color: '#DC2626' },
  {
    slug: 'chapecoense',
    name: 'Chapecoense',
    mascot: 'indio-conda',
    mascotName: 'Índio Condá',
    color: '#16A34A',
  },
];

const VISUAL_BY_SLUG = new Map(SERIE_A_VISUALS.map((c) => [c.slug, c]));

const SLUG_BY_ID: Readonly<Record<number, string>> = {
  1767: 'gremio',
  6684: 'inter',
  1779: 'corinthians',
  1770: 'botafogo',
  4241: 'coritiba',
  90002: 'coritiba',
  1782: 'vitoria',
  4364: 'mirassol',
  90001: 'mirassol',
  4287: 'remo',
  90004: 'remo',
  1783: 'flamengo',
  1769: 'palmeiras',
  1771: 'cruzeiro',
  1765: 'fluminense',
  1777: 'bahia',
  1776: 'saopaulo',
  1766: 'atleticomg',
  1780: 'vasco',
  4286: 'bragantino',
  6685: 'santos',
  1768: 'athletico',
  1772: 'chapecoense',
  4245: 'chapecoense',
  90003: 'chapecoense',
};

function normName(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

const SLUG_BY_NAME: Readonly<Record<string, string>> = {
  gremio: 'gremio',
  inter: 'inter',
  internacional: 'inter',
  corinthians: 'corinthians',
  botafogo: 'botafogo',
  coritiba: 'coritiba',
  vitoria: 'vitoria',
  mirassol: 'mirassol',
  remo: 'remo',
  flamengo: 'flamengo',
  palmeiras: 'palmeiras',
  cruzeiro: 'cruzeiro',
  fluminense: 'fluminense',
  bahia: 'bahia',
  saopaulo: 'saopaulo',
  atleticomg: 'atleticomg',
  mineiro: 'atleticomg',
  atleticomineiro: 'atleticomg',
  vasco: 'vasco',
  vascodagama: 'vasco',
  bragantino: 'bragantino',
  rbbragantino: 'bragantino',
  redbullbragantino: 'bragantino',
  santos: 'santos',
  athleticopr: 'athletico',
  athletico: 'athletico',
  paranaense: 'athletico',
  chapecoense: 'chapecoense',
  chapecoensesc: 'chapecoense',
};

/** Resolve mascote, estampa e cor de qualquer um dos 20 clubes da Série A (por id ou nome). */
export function resolveClubVisual(id: number | null | undefined, name?: string | null): ClubVisual | null {
  const byId = id != null ? SLUG_BY_ID[id] : undefined;
  if (byId) return VISUAL_BY_SLUG.get(byId) ?? null;
  if (!name) return null;
  const byName = SLUG_BY_NAME[normName(name)];
  return byName ? (VISUAL_BY_SLUG.get(byName) ?? null) : null;
}
