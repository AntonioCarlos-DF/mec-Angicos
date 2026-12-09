import { useState } from 'react';
import { Search } from 'lucide-react';
import { participants, participantPhotos } from '../content/participants';
import { pageHref } from './site-navigation';

function ParticipantPortrait({ name }: { name: string }) {
  const photo = participantPhotos[name];
  const [failed, setFailed] = useState(false);
  return <div className="participant-portrait">
    {photo && !failed ? <img src={photo.src} alt={`Foto de ${name}`} width={photo.width} height={photo.height} style={{ objectPosition: photo.position || 'center 30%' }} loading="lazy" decoding="async" onError={() => setFailed(true)} /> : <><span className="participant-initials" aria-hidden="true">{name.split(/\s+/).slice(0, 2).map(word => word[0]).join('')}</span><span>Foto a divulgar</span></>}
  </div>;
}

export default function ParticipantGallery() {
  const [query, setQuery] = useState('');
  const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const filtered = participants.filter(person => normalize(person.name).includes(normalize(query.trim())));
  return <section className="section"><div className="container">
    <p className="participants-note">Nomes conforme a programação preliminar, sujeitos a confirmação e ajustes pela organização.</p>
    <label className="search-field participants-search"><Search aria-hidden="true" /><span className="sr-only">Buscar participante por nome</span><input type="search" placeholder="Busque pelo nome do participante" value={query} onChange={event => setQuery(event.target.value)} /></label>
    <p className="result-count" role="status">{filtered.length} {filtered.length === 1 ? 'participante encontrado' : 'participantes encontrados'}</p>
    <div className="participant-grid">{filtered.map(person => {
      const photo = participantPhotos[person.name];
      return <article className="participant-card" id={person.id} key={person.id}>
        <ParticipantPortrait name={person.name} />
        <div className="participant-copy"><h2>{person.name}</h2>{person.role && <p>{person.role}</p>}
          {photo?.credit && <p className="participant-credit">Foto: {photo.sourceUrl ? <a href={photo.sourceUrl} target="_blank" rel="noreferrer">{photo.credit}</a> : photo.credit}</p>}
          <a className="text-link red" href={pageHref('programacao', person.activities[0].id)}>Ver na programação</a>
        </div>
      </article>;
    })}</div>
    {!filtered.length && <div className="empty-state"><p>Nenhum participante encontrado. Experimente outro nome.</p><button className="button button-outline" type="button" onClick={() => setQuery('')}>Limpar busca</button></div>}
  </div></section>;
}
