export const sitePages = ['inicio', 'sobre', 'programacao', 'grupos-de-trabalho', 'comite-cientifico', 'documento-orientador', 'inscricoes', 'informacoes'] as const;
export const siteOrigin = 'https://seminarioeducacaopopular.mec.gov.br';
export function pageCanonicalUrl(page: typeof sitePages[number]) {
  return siteOrigin + (page === 'inicio' ? '/' : `/${page}`);
}
export const pageTitles: Record<typeof sitePages[number], string> = {
  inicio: 'Início', sobre: 'O Seminário', programacao: 'Programação',
  'grupos-de-trabalho': 'Grupos de Trabalho', 'comite-cientifico': 'Comitê Científico', informacoes: 'Informações',
  'documento-orientador': 'Documento orientador', inscricoes: 'Inscrições',
};
export const eventTitle = 'I Seminário Nacional de Educação Popular em Políticas Educacionais';
export const eventDescription = 'Educação Popular em Políticas Educacionais: conheça o seminário, a programação e os grupos de trabalho. De 17 a 19 de dezembro de 2026, em Angicos, Rio Grande do Norte.';
