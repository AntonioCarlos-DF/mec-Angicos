import program from './program.json' with { type: 'json' };

export type ParticipantPhoto = {
  src: string;
  width: number;
  height: number;
  position?: string;
  credit: string;
  sourceUrl?: string;
};

// Usar somente fotos identificadas para os convidados de Angicos.
// Chave: nome exatamente como aparece na lista derivada abaixo, sem o cargo.
// Caminho sugerido: /images/angicos/participantes/nome-da-pessoa.webp.
export const participantPhotos: Record<string, ParticipantPhoto> = {};

const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const people = new Map<string, { id: string; name: string; role: string; activities: { id: string; title: string; day: number }[] }>();

for (const day of program) {
  for (const activity of day.activities) {
    for (const entry of activity.participants) {
      const [name, ...role] = entry.replace(/^(Convidada?|Mediação|Coordenação|Participação):\s*/i, '').split(' - ');
      if (/^(?:\d+|um|uma) representante\b/i.test(name)) continue;
      const key = normalize(name.trim());
      const existing = people.get(key);
      const occurrence = { id: activity.id, title: activity.title, day: day.day };
      if (existing) {
        existing.activities.push(occurrence);
        if (!existing.role && role.length) existing.role = role.join(' - ');
      } else {
        people.set(key, { id: key.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), name: name.trim(), role: role.join(' - '), activities: [occurrence] });
      }
    }
  }
}

export const participants = [...people.values()];
