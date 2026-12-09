import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CalendarDays, MapPin, Menu, X, Search, Printer, ChevronDown } from 'lucide-react';
import { event, program, groups, committee, questions } from '../content/event';
import { eventTitle, pageTitles } from '../content/pages';
import { pageHref, sitePages, type SitePage } from './site-navigation';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './site-ui';
import InstitutionalBrands from './institutional-brands';
import RegistrationForm from './registration-form';
import ParticipantGallery from './participant-gallery';
import participation from '../content/participation.json';

const artwork = (number: string) => `/images/angicos/ElementosAngicos-${number}.svg`;

function WovenBand() {
  return <div className="woven-band" aria-hidden="true">{Array.from({ length: 6 }, (_, index) => <img key={index} src={artwork('15')} width="3134" height="705" alt="" />)}</div>;
}

function Header({ page }: { page: SitePage }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => { setOpen(false); }, [page]);
  useEffect(() => {
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape' && open) { setOpen(false); toggle.current?.focus(); } };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [open]);
  return <header className="site-header">
    <div className="container header-inner">
      <a className="brand" href="/" aria-label={`${eventTitle} — página inicial`}><img src={artwork('01')} width="1525" height="1098" alt={eventTitle} /></a>
      <button className="menu-toggle" ref={toggle} type="button" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      <nav id="main-navigation" aria-label="Navegação principal" className={open ? 'navigation is-open' : 'navigation'}>
        {sitePages.map(item => <a key={item} href={pageHref(item)} aria-current={page === item ? 'page' : undefined} onClick={() => setOpen(false)}>{pageTitles[item]}</a>)}
      </nav>
    </div>
  </header>;
}

function Footer() {
  return <footer className="site-footer"><div className="container">
    <div className="footer-heading"><img className="footer-wordmark" src={artwork('01')} width="1525" height="1098" alt={eventTitle} loading="lazy" /><div><span>17 a 19 de dezembro de 2026</span><span>Angicos · Rio Grande do Norte</span></div></div>
    <InstitutionalBrands />
    <div className="footer-bottom"><span>I Seminário Nacional de Educação Popular em Políticas Educacionais</span><a href={pageHref('informacoes')}>Informações do evento</a></div>
  </div></footer>;
}

function PageHeading({ page, description, children }: { page: Exclude<SitePage, 'inicio'>; description: string; children?: ReactNode }) {
  return <section className="page-heading"><div className="container page-heading-inner"><div><a className="breadcrumb" href="/">Início</a><span className="eyebrow">ANGICOS · EDUCAÇÃO POPULAR</span><h1>{pageTitles[page]}</h1><p>{description}</p>{children}</div><img className="page-heading-art" src={artwork('05')} width="1156" height="1197" alt="" aria-hidden="true" /></div><WovenBand /></section>;
}

function Home() {
  return <>
    <section className="hero" aria-labelledby="event-title"><div className="container hero-inner">
      <div className="hero-copy"><p className="eyebrow">ANGICOS, RIO GRANDE DO NORTE</p><h1 id="event-title"><span className="sr-only">{eventTitle}</span><img className="event-wordmark" src={artwork('01')} alt="" width="1525" height="1098" fetchPriority="high" /></h1>
        <div className="event-meta"><span><CalendarDays aria-hidden="true" />17 a 19 de dezembro de 2026</span><span><MapPin aria-hidden="true" />Angicos · RN</span></div>
        <p className="hero-intro">{event.introduction}</p><div className="hero-actions"><a className="button button-white" href={pageHref('inscricoes')}>Faça sua inscrição</a><a className="text-link" href={pageHref('programacao')}>Conheça a programação</a></div>
      </div>
      <div className="hero-art"><img src={artwork('13')} alt="Composição da identidade de Angicos: Paulo Freire, livros, um girassol e uma mão escrevendo." width="3588" height="3365" fetchPriority="high" /></div>
    </div><WovenBand /></section>
    <section className="section introduction"><div className="container intro-grid"><div><span className="eyebrow red">O SEMINÁRIO</span><h2>De Angicos,<br />para a educação<br /><em>de todo o Brasil.</em></h2><img className="writing-art" src={artwork('12')} width="1171" height="1559" alt="Ilustração de uma mão escrevendo: Angicos — RN." loading="lazy" /></div><div className="intro-text"><p className="lead">Um encontro para construir, coletivamente, os caminhos da Educação Popular como política de Estado.</p><p>{event.presentation[0]}</p><p>{event.presentation[2]}</p><a className="button button-red" href={pageHref('sobre')}>Conheça a proposta</a></div></div></section>
    <section className="theme-section"><div className="container"><span className="eyebrow">DIÁLOGO, PARTICIPAÇÃO E CONSTRUÇÃO COLETIVA</span><h2>Saberes dos territórios.<br />Caminhos para as políticas públicas.</h2><div className="theme-columns"><div><img className="theme-art" src={artwork('03')} width="1810" height="2256" alt="" loading="lazy" /><h3>Educação como direito</h3><p>Debates sobre a garantia do direito à educação e o enfrentamento das desigualdades educacionais.</p></div><div><img className="theme-art" src={artwork('11')} width="1171" height="1559" alt="" loading="lazy" /><h3>Participação social</h3><p>Movimentos sociais, educadores, pesquisadores e gestores na construção das políticas educacionais.</p></div><div><img className="theme-art" src={artwork('05')} width="1156" height="1197" alt="" loading="lazy" /><h3>Política de Estado</h3><p>Discussão de uma proposta de Plano de Desenvolvimento da Educação Popular.</p></div></div></div></section>
    <section className="section"><div className="container"><div className="section-heading"><div><span className="eyebrow red">TRÊS DIAS DE ENCONTRO</span><h2>Na programação</h2></div><a className="button button-outline" href={pageHref('programacao')}>Ver programação completa</a></div><p className="section-note">Programação preliminar, sujeita a ajustes.</p><div className="day-overview">{program.map(day => <a key={day.id} href={pageHref('programacao', day.id)} className="day-preview"><span className="day-date"><strong>{day.day}</strong><span>DEZEMBRO<br />{day.weekday}</span></span><h3>{day.day === 17 ? 'Encontro e abertura' : day.day === 18 ? 'Memória e participação' : 'Construção e compromissos'}</h3><p>{day.day === 17 ? 'Credenciamento, mesa temática, cinema e conferência de abertura.' : day.day === 18 ? 'Medalha Paulo Freire, grupos de trabalho e diálogo com movimentos sociais.' : 'Mesas temáticas, sínteses dos GTs e leitura da Carta de Angicos.'}</p><span className="day-preview-link">Consultar atividades</span></a>)}</div></div></section>
    <section className="groups-banner"><div className="container groups-banner-inner"><img src={artwork('10')} alt="" width="1156" height="1356" loading="lazy" /><div><span className="eyebrow">GRUPOS DE TRABALHO</span><h2>A pluralidade de saberes<br />em uma construção comum.</h2><p>Conheça os temas que conectam a Educação Popular às diferentes modalidades, territórios e políticas educacionais.</p><a className="button button-white" href={pageHref('grupos-de-trabalho')}>Explore os grupos de trabalho</a></div></div></section>
    <section className="section participation-section"><div className="container participation-cards"><article><span className="eyebrow red">DOCUMENTO ORIENTADOR</span><h2>Referências para o encontro.</h2><p>Leia o documento orientador, com as referências para os debates e as atividades do evento.</p><a className="button button-outline" href={pageHref('documento-orientador')}>Acessar documento orientador</a></article><article><span className="eyebrow red">{participation.capacity} VAGAS + FILA DE ESPERA</span><h2>Participe dessa construção.</h2><p>Inscreva-se para participar do Seminário em Angicos. São {participation.capacity} vagas confirmadas. Após esse limite, as inscrições seguem na fila de espera.</p><a className="button button-red" href={pageHref('inscricoes')}>Fazer inscrição</a></article></div></section>
    <section className="section"><div className="container information-grid"><div><span className="eyebrow red">PREPARE SUA PARTICIPAÇÃO</span><h2>Nos encontramos<br />em Angicos.</h2><p>Consulte os locais das atividades e acompanhe as informações sobre o Seminário.</p><a className="button button-outline" href={pageHref('informacoes')}>Informações do evento</a></div><div className="venue-summary"><MapPin aria-hidden="true" /><h3>Angicos · Rio Grande do Norte</h3><p>Atividades na UFERSA e na praça do centro da cidade, conforme a programação.</p><hr /><CalendarDays aria-hidden="true" /><h3>17 a 19 de dezembro de 2026</h3><p>Credenciamento previsto para 17 de dezembro, das 8h às 10h, na UFERSA.</p></div></div></section>
  </>;
}

function About() {
  return <><PageHeading page="sobre" description="Educação Popular, participação social e o direito à educação." /><section className="section"><div className="container about-grid"><div className="prose"><span className="eyebrow red">APRESENTAÇÃO</span><h2>Um diálogo que parte dos territórios.</h2>{event.presentation.map(p => <p key={p}>{p}</p>)}<a className="button button-red" href={pageHref('programacao')}>Consultar programação</a></div><aside className="about-art"><img src={artwork('04')} width="1810" height="2256" alt="Retrato ilustrado de Paulo Freire, parte da identidade visual do Seminário." /><p>Angicos integra a história da Educação Popular brasileira pela experiência de alfabetização de Paulo Freire, em 1963.</p></aside></div></section></>;
}

function Program() {
  const [query, setQuery] = useState('');
  const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const hash = new URL(window.location.href).hash.slice(1);
  const initialDay = program.find(day => day.id === hash || day.activities.some(activity => activity.id === hash))?.id || program[0].id;
  const matches = (activity: typeof program[number]['activities'][number]) => normalize([activity.title, activity.location, ...activity.participants].join(' ')).includes(normalize(query.trim()));
  return <><PageHeading page="programacao" description="Três dias de debates, encontros e construção coletiva em Angicos."><span className="status-label">Programação preliminar · sujeita a ajustes</span></PageHeading>
    <section className="section agenda-section"><div className="container"><div className="agenda-tools"><label className="search-field"><Search aria-hidden="true" /><span className="sr-only">Buscar na programação</span><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Busque uma atividade, participante ou local" /></label><button className="button button-outline print-button" type="button" onClick={() => window.print()}><Printer aria-hidden="true" />Imprimir programação</button></div>
      <div className="agenda-interactive">{query.trim() ? <div className="search-results" aria-live="polite"><p className="result-count">{program.reduce((n, d) => n + d.activities.filter(matches).length, 0)} atividade(s) encontrada(s)</p>{program.map(day => { const activities = day.activities.filter(matches); return activities.length ? <div key={day.id}><h2 className="agenda-day-title">{day.day} de dezembro · {day.weekday}</h2><ActivityList activities={activities} /></div> : null; })}</div> : <Tabs key={initialDay} defaultValue={initialDay} className="program-tabs"><TabsList className="day-tabs" aria-label="Dias da programação">{program.map(day => <TabsTrigger key={day.id} value={day.id}><span>{day.day} de dezembro</span><small>{day.weekday}</small></TabsTrigger>)}</TabsList>{program.map(day => <TabsContent key={day.id} value={day.id}><div id={day.id} className="agenda-day"><h2 className="agenda-day-title">{day.day} de dezembro <span>{day.weekday}</span></h2><ActivityList activities={day.activities} /></div></TabsContent>)}</Tabs>}</div>
      <div className="print-program">{program.map(day => <section key={day.id}><h2 className="agenda-day-title">{day.day} de dezembro · {day.weekday}</h2><ActivityList activities={day.activities} print /></section>)}</div>
      <p className="agenda-footnote">Participantes e locais conforme a programação preliminar. Informações ainda não definidas serão atualizadas pela organização.</p>
    </div></section></>;
}

function ActivityList({ activities, print = false }: { activities: typeof program[number]['activities']; print?: boolean }) {
  return <ol className="activity-list">{activities.map(activity => <li className="activity" key={activity.id} id={print ? undefined : activity.id}><div className="activity-time">{activity.time}</div><div className="activity-body"><h3>{activity.title}</h3>{activity.participants.length > 0 && <details className="participants" open={print || undefined}><summary>Participantes e mediação <ChevronDown aria-hidden="true" /></summary><ul>{activity.participants.map(person => <li key={person}>{person}</li>)}</ul></details>}<p className="activity-location"><MapPin aria-hidden="true" />{activity.location ? `${activity.location}${activity.locationPending ? ' · a confirmar' : ''}` : 'Local a divulgar'}</p></div></li>)}</ol>;
}

function WorkingGroups() {
  const [query, setQuery] = useState('');
  const search = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const filtered = groups.filter(group => search(`GT ${group.number} ${group.title} ${group.coordination}`).includes(search(query.trim())));
  return <><PageHeading page="grupos-de-trabalho" description="Diferentes experiências, territórios e saberes na construção das políticas educacionais." /><section className="section"><div className="container"><div className="groups-introduction"><div><h2>Diálogos que se encontram.</h2><p>Os GTs se reúnem em três sessões nos dias 18 e 19 de dezembro, nas salas de aula da UFERSA, com discussão temática, síntese e entrega dos relatórios.</p></div><a className="button button-outline" href={pageHref('programacao')}>Consultar horários</a></div><label className="search-field groups-search"><Search aria-hidden="true" /><span className="sr-only">Buscar grupo de trabalho</span><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Busque por tema ou coordenação" /></label><p className="result-count" aria-live="polite">{filtered.length} grupo(s) de trabalho</p><div className="groups-list">{filtered.map(group => <details className="group" key={group.number} id={`gt-${group.number}`}><summary><span className="group-number">GT {group.number}</span><h3>{group.title}</h3><ChevronDown aria-hidden="true" /></summary><div className="group-content"><span className="eyebrow red">COORDENAÇÃO INDICADA</span><p>{group.coordination || 'A divulgar.'}</p><p><strong>Local:</strong> Salas de aula da UFERSA. Distribuição de salas a divulgar.</p><p className="muted">Temas e coordenações conforme o documento de programação. Orientações de participação serão divulgadas pela organização.</p></div></details>)}</div>{filtered.length === 0 && <p className="empty-state">Nenhum grupo encontrado. Experimente outro tema ou nome.</p>}</div></section></>;
}

function Committee() {
  return <><PageHeading page="comite-cientifico" description="Os diferentes olhares que contribuem para a construção do Seminário." /><section className="section"><div className="container"><div className="committee-introduction"><h2>Saberes em diálogo.</h2><p>Composição indicada no documento de programação do evento, sujeita à confirmação dos nomes pela organização.</p></div><ul className="committee-list">{committee.map(person => <li key={person.name}><h3>{person.name}</h3><p>{person.affiliation}</p></li>)}</ul></div></section></>;
}

function Information() {
  return <><PageHeading page="informacoes" description="Locais, participação e orientações para o encontro em Angicos." /><section className="section"><div className="container"><div className="information-grid"><div><span className="eyebrow red">O ENCONTRO</span><h2>Angicos, território<br />de Educação Popular.</h2><p>De 17 a 19 de dezembro de 2026, o Seminário reúne atividades na UFERSA e na praça do centro da cidade.</p><p>O credenciamento está previsto para o dia 17 de dezembro, das 8h às 10h, na UFERSA.</p><a className="button button-red" href={pageHref('programacao')}>Ver atividades e locais</a></div><div className="venue-summary"><h3>UFERSA</h3><p>Credenciamento, mesas temáticas, exibição de filme, grupos de trabalho e refeições, conforme a programação.</p><hr /><h3>Praça do centro da cidade</h3><p>Conferência de abertura, entrega da Medalha Paulo Freire e cerimônia de encerramento com leitura da Carta de Angicos.</p><p className="muted">Endereços detalhados e orientações de acesso serão divulgados pela organização.</p></div></div><div className="faq"><span className="eyebrow red">DÚVIDAS FREQUENTES</span><h2>Para se organizar.</h2>{questions.map(question => <details key={question.title}><summary>{question.title}<ChevronDown aria-hidden="true" /></summary><p>{question.answer}</p></details>)}</div></div></section></>;
}

function GuidingDocument() {
  const document = participation.document as { title: string; url: string } | null;
  return <><PageHeading page="documento-orientador" description="Referências e orientações para a participação e os debates do Seminário." /><section className="section"><div className="container document-layout"><div><span className="eyebrow red">DOCUMENTO ORIENTADOR</span><h2>Uma referência para a construção coletiva.</h2><p>Consulte aqui o documento orientador do evento, com as referências para os debates e as atividades do Seminário.</p>{document ? <div className="document-actions"><h3>{document.title}</h3><a className="button button-red" href={document.url} target="_blank" rel="noopener noreferrer">Ler documento</a><a className="button button-outline" href={document.url} download>Baixar documento</a></div> : <div className="document-pending"><h3>Em breve</h3><p>O documento orientador será disponibilizado nesta página pela organização.</p></div>}<a className="text-link red" href={pageHref('programacao')}>Consultar programação</a></div><img src={artwork('12')} width="1171" height="1559" alt="Ilustração de uma mão escrevendo, da identidade visual de Angicos." loading="lazy" /></div></section></>;
}

function Registrations() {
  return <><PageHeading page="inscricoes" description="Participe do I Seminário Nacional de Educação Popular em Políticas Educacionais."><span className="status-label">{participation.capacity} vagas + fila de espera</span></PageHeading><section className="section"><div className="container registration-layout"><div className="registration-introduction"><span className="eyebrow red">PARTICIPE DO SEMINÁRIO</span><h2>Seu lugar neste encontro.</h2><p>São {participation.capacity} vagas para o evento, de 17 a 19 de dezembro de 2026, em Angicos, no Rio Grande do Norte.</p><p>Após o preenchimento das vagas, você pode se inscrever na fila de espera. Preencha o formulário e confira sua situação após o envio. O comprovante da sua inscrição será enviado por e-mail.</p><a className="text-link red" href={pageHref('programacao')}>Conheça a programação</a></div><RegistrationForm /></div></section></>;
}

export default function EventSite({ page }: { page: SitePage }) {
  return <><a className="skip-link" href="#conteudo">Pular para o conteúdo</a><Header page={page} /><main id="conteudo" key={page}>{page === 'inicio' ? <Home /> : page === 'sobre' ? <About /> : page === 'programacao' ? <Program /> : page === 'participantes' ? <><PageHeading page="participantes" description="Conheça as pessoas indicadas na programação do Seminário de Angicos." /><ParticipantGallery /></> : page === 'grupos-de-trabalho' ? <WorkingGroups /> : page === 'comite-cientifico' ? <Committee /> : page === 'documento-orientador' ? <GuidingDocument /> : page === 'inscricoes' ? <Registrations /> : <Information />}</main><Footer /></>;
}
