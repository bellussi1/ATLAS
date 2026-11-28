import { isUnlistedReading } from '@core/content/editorial/public-readings';

/**
 * Source files of the published readings. Build-time only: `content:build` compiles them into the
 * R2 release, and the app reads them from there, never from its bundle.
 */
export interface PublishedIdeologySource {
  page: string;
  supplement: string;
  /** Compiled and reachable by direct URL, but not listed on the home, search or curated paths. */
  unlisted?: boolean;
}

const readingSource = (slug: string): PublishedIdeologySource => ({
  page: `content/ideologies/${slug}/page.json`,
  supplement: `content/graph/${slug}.json`,
  ...(isUnlistedReading(slug) ? { unlisted: true } : {}),
});

export const publishedIdeologies: Readonly<Record<string, PublishedIdeologySource | undefined>> = {
  marxismo: readingSource('marxismo'),
  liberalismo: readingSource('liberalismo'),
  'social-democracia': readingSource('social-democracia'),
  anarquismo: readingSource('anarquismo'),
  nazismo: readingSource('nazismo'),
  stalinismo: readingSource('stalinismo'),
  trabalhismo: readingSource('trabalhismo'),
  'era-vargas': readingSource('era-vargas'),
  'golpe-de-1964': readingSource('golpe-de-1964'),
  estado: readingSource('estado'),
  revolucao: readingSource('revolucao'),
  'karl-marx': readingSource('karl-marx'),
  'adam-smith': readingSource('adam-smith'),
  'segunda-guerra-mundial': readingSource('segunda-guerra-mundial'),
  'ditadura-militar-brasileira': readingSource('ditadura-militar-brasileira'),
  capitalismo: readingSource('capitalismo'),
  feminismo: readingSource('feminismo'),
  'constituicao-brasileira-de-1988': readingSource('constituicao-brasileira-de-1988'),
  democracia: readingSource('democracia'),
  fascismo: readingSource('fascismo'),
  'guerra-fria': readingSource('guerra-fria'),
  iluminismo: readingSource('iluminismo'),
  'escravidao-e-abolicao': readingSource('escravidao-e-abolicao'),
  'revolucao-francesa': readingSource('revolucao-francesa'),
  'direitos-humanos': readingSource('direitos-humanos'),
  nacionalismo: readingSource('nacionalismo'),
  'colonialismo-e-imperialismo': readingSource('colonialismo-e-imperialismo'),
  populismos: readingSource('populismos'),
  'primeira-republica': readingSource('primeira-republica'),
  'getulio-vargas': readingSource('getulio-vargas'),
  'meio-ambiente-e-justica-climatica': readingSource('meio-ambiente-e-justica-climatica'),
  'tecnologia-e-poder': readingSource('tecnologia-e-poder'),
  'revolucao-russa': readingSource('revolucao-russa'),
  'revolucao-cubana': readingSource('revolucao-cubana'),
  'guerra-do-paraguai': readingSource('guerra-do-paraguai'),
  'independencia-do-brasil': readingSource('independencia-do-brasil'),
  'revolucao-industrial': readingSource('revolucao-industrial'),
  'primeira-guerra-mundial': readingSource('primeira-guerra-mundial'),
  'uniao-sovietica': readingSource('uniao-sovietica'),
  'uniao-europeia': readingSource('uniao-europeia'),
  'imperio-do-brasil': readingSource('imperio-do-brasil'),
  sindicalismo: readingSource('sindicalismo'),
  globalizacao: readingSource('globalizacao'),
  neoliberalismo: readingSource('neoliberalismo'),
  'redemocratizacao-do-brasil': readingSource('redemocratizacao-do-brasil'),
  'democracia-crista': readingSource('democracia-crista'),
  federalismo: readingSource('federalismo'),
  descolonizacao: readingSource('descolonizacao'),
  republicanismo: readingSource('republicanismo'),
  anarcossindicalismo: readingSource('anarcossindicalismo'),
  tecnocracia: readingSource('tecnocracia'),
  'escola-keynesiana': readingSource('escola-keynesiana'),
  quilombismo: readingSource('quilombismo'),
  'socialismo-libertario': readingSource('socialismo-libertario'),
  ambientalismo: readingSource('ambientalismo'),
  ecossocialismo: readingSource('ecossocialismo'),
  'ecologia-profunda': readingSource('ecologia-profunda'),
  islamismo: readingSource('islamismo'),
  peronismo: readingSource('peronismo'),
  desenvolvimentismo: readingSource('desenvolvimentismo'),
  positivismo: readingSource('positivismo'),
  'integralismo-brasileiro': readingSource('integralismo-brasileiro'),
  sionismo: readingSource('sionismo'),
  kemalismo: readingSource('kemalismo'),
  titoismo: readingSource('titoismo'),
  apartheid: readingSource('apartheid'),
  'direitos-civis': readingSource('direitos-civis'),
  'movimento-zapatista': readingSource('movimento-zapatista'),
};
