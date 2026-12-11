import { useEffect, useRef, useState, type FormEvent } from 'react';
import participation from '../content/participation.json';
import groups from '../content/groups.json';
import { loadRegistrationAvailability, registerParticipant, RegistrationError, type Availability, type Receipt, type GtChoices } from '../lib/registration-client';

export default function RegistrationForm() {
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [checking, setChecking] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [serviceError, setServiceError] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [name, setName] = useState('');
  const [gtChoices, setGtChoices] = useState(['', '', '']);
  const requestId = useRef('');
  const success = useRef<HTMLDivElement>(null);
  const controller = useRef<AbortController | null>(null);

  async function loadAvailability() {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setChecking(true);
    setServiceError(false);
    let timedOut = false;
    const timeout = setTimeout(() => { timedOut = true; current.abort(); }, 10000);
    try {
      const data = await loadRegistrationAvailability(current.signal);
      setAvailability(data);
    } catch {
      if (current.signal.aborted && !timedOut) return;
      setAvailability(null);
      setServiceError(true);
    } finally { clearTimeout(timeout); if (!current.signal.aborted || timedOut) setChecking(false); }
  }
  useEffect(() => {
    void loadAvailability();
    const refresh = () => { if (document.visibilityState === 'visible') void loadAvailability(); };
    document.addEventListener('visibilitychange', refresh);
    return () => { controller.current?.abort(); document.removeEventListener('visibilitychange', refresh); };
  }, []);
  useEffect(() => { if (receipt) success.current?.focus(); }, [receipt]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending || !availability?.open) return;
    const form = new FormData(e.currentTarget);
    requestId.current ||= crypto.randomUUID();
    const payload = { fullName: String(form.get('fullName') || ''), email: String(form.get('email') || ''), organization: String(form.get('organization') || ''), gtChoices: gtChoices.map(Number) as GtChoices, consent: form.get('consent') === 'on', requestId: requestId.current };
    setPending(true);
    setError('');
    try {
      const data = await registerParticipant(payload, AbortSignal.timeout(20000));
      setName(payload.fullName.trim());
      setReceipt(data);
      void loadAvailability();
    } catch (err) {
      if (err instanceof RegistrationError && err.code === 'REQUEST_REUSED') requestId.current = '';
      if (err instanceof RegistrationError && err.code === 'CLOSED') void loadAvailability();
      setError(err instanceof RegistrationError ? err.message : 'Não foi possível confirmar sua inscrição. Confira a conexão e tente novamente.');
    }
    finally { setPending(false); }
  }

  if (receipt) return <div className="registration-receipt" tabIndex={-1} ref={success}>
    <span className="eyebrow red">{receipt.status === 'waitlisted' ? 'FILA DE ESPERA' : 'INSCRIÇÃO CONFIRMADA'}</span>
    <h2>{receipt.status === 'waitlisted' ? `Você está na fila de espera, ${name}.` : `Nos encontramos em Angicos, ${name}.`}</h2>
    {receipt.status === 'waitlisted' ? <><p><strong>Posição na fila de espera: {receipt.waitlistPosition}</strong></p><p>As {participation.capacity} vagas foram preenchidas. Sua inscrição na fila de espera foi registrada; a participação depende da liberação de vaga e da confirmação pela organização.</p></> : <p>Sua vaga está confirmada.</p>}
    <p>O comprovante da sua inscrição será enviado para o e-mail informado. Confira também a pasta de spam e guarde o protocolo abaixo.</p><p className="receipt-protocol"><strong>Protocolo</strong><span>{receipt.protocol}</span></p>
    <p><strong>Organização:</strong> {receipt.organization}</p>
    <p><strong>Suas preferências de GT</strong></p><ol>{receipt.gtChoices.map(gt => <li key={gt}>GT {gt} — {groups.find(group => group.number === gt)?.title}</li>)}</ol>
  </div>;

  return <div className="registration-panel">
    <div className="registration-availability" aria-live="polite">{checking ? <p>Consultando disponibilidade de vagas…</p> : serviceError ? <div><p>Não foi possível consultar as inscrições neste momento.</p><button className="button button-outline" type="button" onClick={() => void loadAvailability()}>Tentar novamente</button></div> : availability?.open ? availability.remaining > 0 ? <p><strong>{availability.remaining} vagas disponíveis</strong><span>São {participation.capacity} vagas confirmadas. Após esse limite, as inscrições seguem na fila de espera.</span></p> : <p><strong>Fila de espera aberta</strong><span>As {participation.capacity} vagas foram preenchidas. Você ainda pode se inscrever na fila de espera.</span></p> : <p><strong>Inscrições encerradas</strong></p>}</div>
    <form onSubmit={submit} aria-label="Formulário de inscrição" aria-busy={pending}>
      <fieldset disabled={pending || checking || !availability?.open}>
        <legend className="sr-only">Dados para inscrição</legend>
        <label>Nome completo <span aria-hidden="true">*</span><input name="fullName" autoComplete="name" required minLength={3} maxLength={160} /></label>
        <label>E-mail <span aria-hidden="true">*</span><input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
        <label>Organização <span aria-hidden="true">*</span><input name="organization" autoComplete="organization" required maxLength={200} /></label>
        <fieldset className="registration-gt-fields" aria-describedby="registration-gt-description">
        <legend>Grupos de Trabalho (GTs)</legend>
        <p id="registration-gt-description">Indique o GT de sua preferência. A alocação nos grupos está sujeita ao limite de vagas.</p>
        {['Primeira opção de GT', 'Segunda opção de GT', 'Terceira opção de GT'].map((label, index) => <label key={label}>{label} <span aria-hidden="true">*</span>
          <select name={`gtChoice${index + 1}`} required value={gtChoices[index]} onChange={event => setGtChoices(previous => previous.map((value, position) => position === index ? event.target.value : value))}>
            <option value="">Selecione um GT</option>
            {groups.map(group => <option key={group.number} value={group.number} disabled={gtChoices.some((value, position) => position !== index && value === String(group.number))}>GT {group.number} — {group.title}</option>)}
          </select>
        </label>)}
        <p className="form-note">Escolha três GTs diferentes, em ordem de preferência.</p>
        </fieldset>
        <label className="consent-field"><input type="checkbox" name="consent" required /><span>Concordo com o uso dos dados informados pela organização para gerenciar minha inscrição e participação neste evento.</span></label>
        <p className="form-note">Os campos com * são obrigatórios. Uma inscrição por e-mail. As primeiras {participation.capacity} inscrições recebem vaga confirmada; as seguintes entram na fila de espera. Confira sua situação após o envio.</p>
        <button type="submit" className="button button-red">{pending ? 'Enviando inscrição…' : availability?.remaining === 0 ? 'Entrar na fila de espera' : 'Fazer inscrição'}</button>
      </fieldset>
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
  </div>;
}
