# Angicos — Educação Popular

Site do I Seminário Nacional de Educação Popular em Políticas Educacionais, em Angicos/RN. React, TypeScript e Vite, com navegação entre páginas e geração de HTML para hospedagem estática.

## Executar

Use Node.js 24 ou posterior, dentro de `site`:

```sh
nvm use
npm install
npm run dev
```

O Vite informa o endereço local, normalmente `http://127.0.0.1:5173`.

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

O build gera `dist/` com a página inicial e as páginas `/sobre`, `/programacao`, `/grupos-de-trabalho`, `/comite-cientifico` e `/informacoes`.

As inscrições foram ocultadas e o formulário foi desativado no site em 16/12/2026: menu, chamadas na página inicial e orientação no FAQ foram retirados. A rota `/inscricoes` e suas variantes deixam de exibir o formulário e retornam 404. O código de integração e os registros existentes no Supabase foram preservados; esta alteração não modifica as RPCs do banco. É necessário publicar o novo build para atualizar o site no ar.

O endereço principal é `https://seminarioeducacaopopular.mec.gov.br/`. As URLs canônicas das páginas e os links dos próximos e-mails usam esse domínio. O domínio deve estar associado à hospedagem do site e liberar acesso às páginas e aos arquivos estáticos; configurar o endereço no código não altera DNS, regras de acesso ou o projeto da Vercel.

`npm run dev` serve o desenvolvimento; `npm run preview` confere o build estático. O formulário usa o SDK do Supabase diretamente no navegador. A hospedagem na Vercel não exige servidor Node permanente nem funções locais de API.

## Conteúdo e identidade

- `content/event.ts`: apresentação e orientações.
- `content/program.json`: dias, horários, participantes e locais.
- `content/groups.json`: temas, ementas recebidas e coordenações de referência dos GTs.
- `content/committee.json`: composição indicada para o comitê científico.
- `content/pages.ts`: navegação e títulos.
- `content/participation.json`: capacidade de 100 vagas confirmadas e configuração do documento orientador.
- `lib/registration-client.ts`: integração com Supabase.
- `supabase/migrations/`: tabela, permissões e funções PostgreSQL de inscrição.
- `app/globals.css`: estilos, responsividade e impressão.
- `public/images/angicos/`: elementos SVG e réguas de marcas fornecidos para este evento.

Os originais enviados estão em `../references/angicos/` e `../identidadeVisual/angicos/`. O Markdown original e o arquivo ZIP ficam apenas nas referências. A nota técnica em PDF foi retirada da área pública após o usuário esclarecer que é um material de trabalho, e não o documento orientador final. O original foi preservado apenas nas referências do projeto.

A aplicação visual segue os arquivos fornecidos:

- A assinatura do evento é `ElementosAngicos-01.svg`, exibida sem redesenho no cabeçalho, na abertura e no rodapé. O lettering Chinese Rocks permanece convertido em curvas no próprio arquivo original.
- Vermelho `#a81916` e branco são as cores predominantes. O azul `#344596`, presente em um pequeno detalhe do vetor original, permanece apenas nas próprias ilustrações; não é ampliado para fundos de seções.
- Os textos usam Rawline, identificada nas fontes incorporadas de `NotaTecnicaAngicosRN.pdf`. Os pesos 400 a 900 estão hospedados em `public/fonts/rawline/`, com licença e créditos, para não depender de carregamento externo. Não foram extraídas as fontes parciais incorporadas no PDF.
- Os arquivos WOFF2 vieram do [servidor oficial do Design System de Governo](https://cdngovbr-ds.estaleiro.serpro.gov.br/design-system/fonts/rawline/css/rawline.css). Licença e créditos foram preservados a partir do [repositório da família Rawline](https://github.com/h-ibaldo/Raleway_Fixed_Numerals).
- As ilustrações, a composição principal e as marcas institucionais usam os arquivos originais, sem filtros, recoloração ou distorção. Conforme solicitado, MEC e Governo do Brasil aparecem em uma faixa maior, acima das demais instituições. As marcas são exibidas por janelas SVG da própria régua PNG fornecida, preservando seus pixels. As quatro instituições restantes aparecem abaixo, em quatro colunas no computador e duas no celular.
- A faixa decorativa repete unidades completas do vetor `ElementosAngicos-15.svg`, respeitando sua proporção. Não há recorte vertical do desenho.

## Critérios da transcrição

As datas exibidas seguem o cabeçalho e as atividades do documento: **17 a 19 de dezembro de 2026**. A apresentação do Markdown menciona 16 a 18/12; a nota técnica em PDF confirma 17 a 19/12, em concordância com o cabeçalho e a agenda do Markdown.

A agenda é apresentada como preliminar. O ponto de interrogação no local do coffee break de 17/12 virou a indicação “a confirmar”. Locais ausentes aparecem como “a divulgar”. Cargos escritos apenas como “cargo” foram omitidos; nomes incompletos não foram completados. A composição do comitê é indicada como sujeita à confirmação, conforme a seção de tarefas do documento.

Os 12 GTs foram transcritos exclusivamente do novo documento de Angicos, inclusive seu GT 3. As quantidades previstas para os GTs não são apresentadas como vagas de inscrição.

O projeto utiliza apenas a estrutura técnica da base copiada. Conteúdos, mídias, documentos, endpoints, dados e configurações de serviços do evento anterior foram removidos da aplicação. As inscrições de Angicos usam uma implementação própria, com tabela e RPCs separadas no projeto Supabase definido pelo usuário. O envio de e-mails é feito pelo processo local descrito abaixo, enquanto ele estiver em execução.

## Inscrições: 100 vagas confirmadas e fila de espera

O formulário exige nome completo, e-mail, organização e três GTs diferentes, em ordem de preferência. As opções são os 12 GTs de `content/groups.json` e são validadas também no PostgreSQL; elas não fazem reserva automática de vaga em um GT. A concordância com o uso dos dados para organizar a participação é obrigatória. Cada e-mail pode ter uma única inscrição, seja confirmada ou na espera. Após o envio, o site apresenta a situação, o protocolo e as preferências de GT. O comprovante segue por e-mail; a opção de download na tela foi retirada a pedido do usuário.

A capacidade de 100 vagas confirmadas é aplicada no PostgreSQL. A tabela `public.angicos_registrations` reserva `slot` único de 1 a 100 para as inscrições confirmadas. Após preencher essas vagas, o cadastro continua aberto: cada inscrição adicional recebe `slot` nulo e `waitlist_position` positiva e única, em ordem de inscrição. Uma restrição impede registros sem situação ou com vaga e posição de espera ao mesmo tempo. A função de cadastro valida os dados e serializa as gravações em uma transação. Reenvios idempotentes devolvem o mesmo protocolo e situação, sem duplicar vaga ou posição na fila.

A disponibilidade conta as vagas confirmadas em `remaining` e mantém `open` e `waitlistOpen` verdadeiros até atingir o limite interno de 200 cadastros no total (100 confirmados e até 100 na espera). Ao atingir esse total, ambos passam a `false` e novas inscrições são recusadas no banco com `ANGICOS_CLOSED`, sob o mesmo bloqueio transacional. Reenvios idempotentes continuam devolvendo a inscrição existente após o encerramento. O retorno do cadastro inclui `status` (`confirmed` ou `waitlisted`) e `waitlistPosition` (nulo para confirmados). A tela e o comprovante da fila informam a posição e deixam claro que a participação depende da liberação de vaga e da confirmação pela organização. O limite interno não aparece nos textos da página nem no retorno da disponibilidade: publicamente continuam sendo 100 vagas e fila de espera. Não há promoção automática, interface de cancelamento ou envio de e-mails pela Vercel. A organização pode consultar a fila administrativamente no Table Editor, ordenando `waitlist_position` de forma crescente.

A tabela tem RLS habilitado e acesso direto revogado para `anon` e `authenticated`. O navegador pode executar somente as funções de disponibilidade e cadastro de Angicos. A disponibilidade retorna apenas o total de vagas, as vagas restantes e a situação. Os dados pessoais podem ser consultados administrativamente no Table Editor do Supabase; não há uma listagem pública. Não há banco local nem envio automático de e-mails.

### Preparar o Supabase

Projeto: `juzidoloikzdpqsclvfx`.

As seis migrações de `supabase/migrations/` já foram aplicadas no projeto informado; não as reaplique. Para preparar um ambiente novo, execute uma vez, nesta ordem, [202612080001_angicos_registrations.sql](supabase/migrations/202612080001_angicos_registrations.sql) , [20261209004648_angicos_registration_waitlist.sql](supabase/migrations/20261209004648_angicos_registration_waitlist.sql), [20261209121616_angicos_registration_gt_preferences.sql](supabase/migrations/20261209121616_angicos_registration_gt_preferences.sql) , [20261209121902_angicos_registration_email_delivery.sql](supabase/migrations/20261209121902_angicos_registration_email_delivery.sql), [20261209204836_angicos_registration_required_organization.sql](supabase/migrations/20261209204836_angicos_registration_required_organization.sql) e [20261211213036_angicos_registration_total_limit.sql](supabase/migrations/20261211213036_angicos_registration_total_limit.sql) no SQL Editor do ambiente de destino. A primeira cria a tabela e as RPCs; a segunda adiciona a fila de espera sem remover inscrições nem alterar protocolos e vagas confirmadas existentes. A terceira migração exige os três GTs nas novas inscrições; a quarta registra o envio dos e-mails; a quinta exige a organização e atualiza a assinatura da RPC; a sexta encerra os cadastros ao atingir o limite interno, preservando todas as inscrições existentes. A chave publicável configura a aplicação; a criação da estrutura exige acesso administrativo ao projeto.

As migrações foram validadas localmente com PostgreSQL em memória, incluindo preservação de inscrições existentes, permissões de leitura e gravação, dados inválidos, duplicidade, reenvio, preenchimento das 100 vagas e entrada na fila de espera. Esses testes não criam registros no Supabase real.

Para conferir a estrutura remota, configure as duas variáveis abaixo e execute `npm run supabase:check`. O comando apenas consulta a disponibilidade. Se a migração ainda não foi aplicada, informa `MIGRATION_REQUIRED`. O formulário permanece indisponível quando o banco não está preparado ou não responde; ele não simula confirmações.

### Configurar a Vercel

- **Root Directory:** `site`.
- **Build Command:** `npm run build`.
- **Output Directory:** `dist`.
- **Node.js:** 24 ou posterior.
- Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` nos ambientes desejados antes de gerar o build.

A URL é `https://juzidoloikzdpqsclvfx.supabase.co`. Use a chave publicável do projeto em `VITE_SUPABASE_PUBLISHABLE_KEY`; não use chaves secretas ou `service_role` em variáveis `VITE_*`. Para desenvolvimento, as variáveis ficam em `.env.local`, ignorado pelo Git. O modelo está em `.env.example`. Após alterar as variáveis na Vercel, gere um novo deploy para incorporá-las ao build do Vite.

A aplicação está pronta para hospedagem estática. A migração do Supabase foi aplicada e verificada em 08/12/2026; não foi realizado deploy da Vercel nesta etapa.

### Estado remoto inicial verificado em 08/12/2026

O projeto `juzidoloikzdpqsclvfx` registrou as migrações `angicos_registrations`, versão `20261209000740`, e `angicos_registration_waitlist`, versão `20261209004746` (horários UTC). A RPC pública e `npm run supabase:check` confirmaram capacidade de 100, 100 vagas restantes e fila de espera habilitada. O teste remoto confirmou 100 vagas e as posições 1 e 2 na espera, com idempotência, duplicidade e proteção dos dados, em uma transação com rollback. A consulta posterior confirmou zero inscrições confirmadas e zero na espera. TypeScript, nove testes locais e build passaram com Node.js 24.22.2. O teste no navegador usou PostgreSQL isolado e conferiu comprovantes distintos, fila no celular e o caso em que a última vaga é ocupada durante o preenchimento do formulário.

O projeto ainda se chama `mec-hiphop` no painel e contém tabelas `h2e_*` preexistentes, preservadas. Angicos utiliza exclusivamente sua própria tabela e suas duas RPCs nesse mesmo projeto Supabase; os dados dos eventos não foram copiados nem combinados.

RLS e revogações de acesso direto foram conferidos. Os advisors sinalizam a ausência intencional de políticas na tabela e a execução pública das duas RPCs privilegiadas, conforme o modelo aprovado. Há também um aviso preexistente sobre `rls_auto_enable`, preservada nesta etapa. Os detalhes e links dos advisors estão nas seções 12 e 13 de [CONTEXTO_E_RETOMADA_ANGICOS.md](../CONTEXTO_E_RETOMADA_ANGICOS.md). O endereço principal confirmado pelo usuário é https://seminarioeducacaopopular.mec.gov.br/. As alterações locais ainda precisam de novo deploy para usar o formulário atualizado.

## Documento orientador

A pedido da organização em 15/12/2026, o documento orientador será enviado por e-mail e não será publicado no site. A aba, a rota `/documento-orientador` e o cartão da página inicial foram retirados. O build não gera essa página e o endereço antigo recebe 404. `content/participation.json` permanece com `document: null`. `NotaTecnicaAngicosRN.pdf` continua sendo um material interno, preservado somente nas referências; não republicar esse arquivo como documento orientador.


## Atualização de 09/12/2026: GTs e e-mails no PC

Foram aplicadas as migrações `angicos_registration_gt_preferences` (versão remota `20261209123407`) e `angicos_registration_email_delivery` (`20261209123410`, horários UTC). O cadastro exige três GTs diferentes entre 1 e 12 e grava `gt_first`, `gt_second`, `gt_third`. A confirmação, o comprovante e o e-mail mostram as preferências na ordem escolhida. A RPC antiga sem esses campos foi retirada: **publique o frontend atualizado na Vercel para continuar recebendo inscrições com GTs**.

Inscrições anteriores são preservadas sem inventar preferências. Apenas essas linhas recebem `gt_choices_required=false`; novas linhas recebem `true`. A coluna `institution` preserva os dados históricos e, após a atualização de Organização obrigatória, armazena esse novo campo do formulário. Não há bloqueio geral de 100 cadastros: continuam sendo 100 vagas confirmadas e fila de espera depois disso.

TypeScript, os 16 testes, build e teste no navegador (incluindo celular e as duas prévias de e-mail) passaram. O teste remoto criou 100 confirmados e um registro na espera dentro de uma transação com rollback; validou GTs inválidos/repetidos/ausentes, idempotência e a atualização administrativa do estado de envio. Ao final ficaram **zero inscrições e 100 vagas disponíveis**. Nenhum e-mail real foi enviado.

### Configuração local dos e-mails

O processo replica o fluxo local do H2E: Node.js 24+ consulta apenas `angicos_registrations` no Supabase e Python 3 envia pelo relay institucional. Não há servidor HTTP ou banco local para as inscrições. A Vercel continua servindo o frontend estático.

O arquivo **`.env.email.local`** foi preparado neste PC e fica ignorado pelo Git. Em outro PC, copie `.env.email.example` para `.env.email.local`. Preencha:

- `SUPABASE_SECRET_KEY`: chave secret ou `service_role` do projeto `juzidoloikzdpqsclvfx`, usada exclusivamente pelo processo local. Não colocar essa chave em `VITE_*`, no Git ou na Vercel. A chave publicável do navegador não permite consultar os destinatários.
- `REGISTRATION_EMAIL_FROM`: nome e endereço remetente aprovados para Angicos, no formato `Nome <endereco@dominio>`. O usuário confirmou `eventossecadi@mec.gov.br`; o remetente já está configurado como `Seminário Angicos <eventossecadi@mec.gov.br>`.
- `REGISTRATION_EMAIL_REPLY_TO`: configurado como `eventossecadi@mec.gov.br` para respostas.
- `PUBLIC_ORIGIN`: configurado como `https://seminarioeducacaopopular.mec.gov.br`.

A configuração do relay usa `relaysistemas.mec.gov.br:25`, sem autenticação por usuário/senha, dependendo da rede e do IP liberado. O perfil local segue o H2E: `MEC_RELAY_TLS=off` (sem STARTTLS). A primeira checagem em `auto` encontrou certificado autoassinado; para usar TLS validado, configure `MEC_RELAY_TLS=required` e `MEC_RELAY_CA_FILE` com a CA fornecida pelo MEC. A checagem de conexão/NOOP com o perfil local passou em 09/12/2026; isso não confirma autorização para retransmitir mensagens, que depende também do remetente e do IP.

Execute dentro de `site`:

```sh
npm run email:preview
npm run registrations:mec:check
npm run registrations:mec:once
npm run registrations:mec:watch
```

`email:preview` gera `.data/email-preview-confirmado.html` e `.data/email-preview-espera.html`, sem enviar nada. `check` só conecta e executa NOOP, sem consultar destinatários ou enviar mensagens. `once` processa até 100 pendências; `watch` repete lotes a cada 30 segundos enquanto o terminal estiver aberto. Para parar, use `Ctrl+C`. Para filtrar uma pessoa já cadastrada: `npm run registrations:mec:once -- --email=destinatario@exemplo.com`.

Os e-mails usam a assinatura original de Angicos rasterizada de `ElementosAngicos-01.svg`, sem alterar cores/proporções, conteúdo de Angicos e links da URL informada. A espera recebe posição e aviso de que a participação depende de liberação de vaga e confirmação da organização. As versões em texto e HTML informam: “Este é um e-mail automático. Por favor, não responda a esta mensagem.” Nenhum remetente, conteúdo ou credencial do evento anterior foi copiado.

### Estado e recuperação de envio

A tabela guarda `email_status` (`pending` ou `sent`), `email_provider_id`, `email_sent_at` e `email_attempted_at`. `sent` significa que o relay aceitou a mensagem, não comprova entrega na caixa de entrada. Dados pessoais permanecem sem acesso direto de `anon` e `authenticated`; o processo local usa acesso administrativo.

O diretório privado `.data/`, ignorado pelo Git, contém `angicos-relay.lock` e `angicos-relay-journal.jsonl`. Preserve esse diretório ao reiniciar ou mudar o processo de máquina. O lock impede dois processos no mesmo diretório. Execute apenas uma instância, em um PC por vez; o lock não coordena computadores com diretórios separados.

O diário grava e sincroniza uma marca `sending` antes da chamada SMTP e `accepted` após a aceitação. Se o banco falhar depois da aceitação, o processo seguinte sincroniza o estado sem reenviar. Falhas comprovadamente anteriores ao envio e recusas explícitas do SMTP gravam `not_accepted`, permitindo nova tentativa na próxima execução. Um timeout ou queda durante o envio deixa resultado desconhecido: o processo para e não reenvia automaticamente. Uma falha no encerramento da conexão após a aceitação não desfaz o aceite.

Ao reiniciar em `--watch`, tentativas já marcadas como `sending` ficam retidas para conferência e são excluídas da consulta antes do limite de 100, permitindo processar os demais e-mails. O terminal avisa uma vez por protocolo e mostra a quantidade retida no resumo. `--once` continua sinalizando erro ao encontrar um resultado desconhecido. Antes do primeiro novo envio de cada lote, o processo testa conexão/NOOP; se essa checagem falhar, não cria novas marcas `sending`. Em `--watch`, a checagem é repetida após 30 segundos. Isso não resolve nem libera os registros anteriormente retidos.

Para diagnosticar um bloqueio sem enviar mensagens, execute:

```bash
npm run registrations:mec:journal -- --status
```

O comando mostra os protocolos com resultado desconhecido e o `Message-ID` para consultar nos logs do relay. Novas tentativas registram esse identificador antes de enviar, preservando-o caso o domínio ou o modelo mude depois. Para tentativas antigas sem esse campo, o comando mostra uma estimativa com a configuração atual; use o domínio e a versão da época para conferir o identificador. A tentativa bloqueada anterior à troca de domínio mantém o `Message-ID` em `seminario-angicos.vercel.app`. Após confirmar o resultado no relay, registre uma das duas resoluções, substituindo o protocolo e a data pelos valores reais:

```bash
# Somente se o relay confirmou que NÃO aceitou: permite nova tentativa.
npm run registrations:mec:journal -- --resolve=ANG-PROTOCOLO --not-accepted

# Somente se o relay confirmou aceitação: sincroniza o banco sem reenviar.
npm run registrations:mec:journal -- --resolve=ANG-PROTOCOLO --accepted-at=2026-12-12T15:00:00Z
```

Depois, reinicie `npm run registrations:mec:watch`. A resolução mantém o histórico do diário e não envia mensagens. Não apague o diário inteiro para resolver uma falha. Lock remanescente só deve ser removido depois de verificar que o PID/host registrados não estão executando o processo.

O remetente e o endereço de respostas estão configurados como `eventossecadi@mec.gov.br`. O envio real ainda depende de preencher a chave administrativa local e confirmar a autorização do relay para esse remetente. Nenhum processo de envio ficou rodando nesta implementação.


## Participantes e retratos — temporariamente ocultos

A pedido do usuário e de Carol Diniz, a página foi retirada do menu, das rotas públicas e do build enquanto não há fotos confirmadas. O componente e os dados foram preservados para reativação futura.

A estrutura preservada de `/participantes` reúne os convidados indicados na programação preliminar, com busca por nome (sem diferenciar acentos) e link para a atividade. A lista deriva de `content/program.json`, sem repetir uma pessoa por aparecer em mais de uma atividade. Não utiliza os dados pessoais do banco de inscrições.

`content/participants.ts` contém `participantPhotos`, que associa o nome da pessoa a `src`, `width`, `height`, `credit` e, opcionalmente, `position` e `sourceUrl`. As fotos devem ficar em `public/images/angicos/participantes/`, com nomes de arquivo em minúsculas e hífens. Use somente retratos identificados para os convidados de Angicos, preservando os créditos e a fonte. Não copiar automaticamente as fotos do evento anterior.

No momento, não foram fornecidas fotos de participantes entre os materiais de Angicos. Os cartões exibem iniciais e “Foto a divulgar” quando não existe imagem ou ela falha. A página está preparada, mas a inclusão dos retratos depende de o usuário indicar a pasta/ZIP ou as fontes a utilizar. Nomes incompletos permanecem conforme o documento; não completar identidades por suposição.


## Exibição simplificada de programação e GTs

A partir de 15/12/2026, a programação pública apresenta horário, título, nomes dos participantes, coordenação, mediação e local, inclusive na impressão. A busca considera atividade, participante e local. Os nomes foram atualizados com base em `Programação Angicos.docx.pdf`, fornecido pelo usuário. A página separada de participantes e fotos permanece desativada. Na página de GTs, cada item apresenta número e título, com “Ler ementa” quando há texto fornecido pela organização. Coordenação e local não são exibidos nessa lista; a busca usa somente o número e o nome do GT. A lista de opções do formulário mantém os 12 temas. Os documentos originais e os dados de referência foram preservados.


## Organização obrigatória e aviso de custos

O campo **Organização**, obrigatório e com até 200 caracteres, aparece depois do e-mail. A RPC de cadastro recebe `p_organization`, valida conteúdo não vazio e grava o valor aparado em `institution`. A resposta inclui `organization`, usada na tela de confirmação; o e-mail também mostra a organização, quando disponível.

A migração `20261209204836_angicos_registration_required_organization.sql` já foi aplicada, com versão remota `20261209205618`. As duas inscrições existentes foram preservadas sem preencher a organização por suposição; receberam `organization_required=false`. Novas linhas recebem `true` e a restrição do banco exige a organização. A assinatura anterior da RPC sem organização foi retirada: publicar o frontend atualizado para continuar recebendo novos cadastros.

Na apresentação de inscrições foi incluída a frase: “Os custos de participação no evento são de responsabilidade do participante.”

TypeScript, 18 testes, build e conferência no navegador passaram. A verificação remota usou rollback e não deixou registros de teste: as duas inscrições anteriores permaneceram, com 98 vagas disponíveis na consulta. Nenhum e-mail foi enviado pelo agente. Reiniciar o processo local de envio para carregar a consulta e o modelo de e-mail atualizados.

## Página 404

`public/404.html` é uma página independente, em Rawline, vermelho e branco, com a marca e a ilustração originais de Angicos. Funciona sem JavaScript e oferece links absolutos para o início e a programação, inclusive quando o endereço inválido tem vários níveis.

O Vite copia o arquivo para `dist/404.html`. A Vercel reconhece esse arquivo e o entrega em URLs inexistentes com status HTTP 404, conforme sua [documentação de páginas 404](https://vercel.com/docs/routing/custom-404-pages). Não foi adicionado redirecionamento geral para a página inicial. O middleware local de desenvolvimento e preview também responde com essa 404 para páginas desconhecidas, preservando as rotas existentes e os arquivos estáticos. Foram conferidos GET, HEAD, status, links e exibição em computador e celular. A mudança na hospedagem depende do próximo deploy.


## Local e parcerias confirmados

O nome correto da praça é **Praça Pública José da Penha**, conforme a correção enviada pela organização. Foi atualizado na agenda, na página inicial, nas informações e nas perguntas frequentes. O título da faixa das instituições parceiras no rodapé é **Parceria**, mantendo as marcas e a hierarquia já aprovadas.


## Limite interno de cadastros — 11/12/2026

A pedido do usuário, as inscrições encerram ao atingir 200 cadastros no total, mantendo as 100 vagas confirmadas. O limite é aplicado exclusivamente no banco e não é anunciado ao público: a página continua informando 100 vagas e fila de espera. A migração `20261211213036_angicos_registration_total_limit.sql` foi aplicada no Supabase com versão remota `20261211213151`. O formulário já reconhece a disponibilidade encerrada; a alteração local também trata o caso em que o limite é atingido durante o preenchimento, com a mensagem “Inscrições encerradas.” e nova consulta da disponibilidade. Essa melhoria de tratamento precisa de publicação do frontend.

TypeScript, 18 testes e build passaram. O teste remoto verificou a abertura com 199, a última entrada na espera com 200, a rejeição do cadastro seguinte como `anon`, a idempotência após o encerramento e a proteção de leitura. Tudo foi revertido com rollback; permaneceram 100 confirmados e 1 na espera, sem registros de teste ou envio de e-mails.


## Programação revisada pelo flyer v5 — 13/12/2026

Os locais foram conferidos visualmente na página 2 de `FlyerAngicosFinalv5Impressao.pdf`, fornecido pelo usuário na pasta Downloads do Windows. O credenciamento de 17/12, das 8h às 10h, passa para o Auditório do Memorial Paulo Freire; a página Informações e o FAQ também foram corrigidos. Todos os almoços e jantares passam para Centro de Convivência e Restaurante Universitário. Os coffee breaks da tarde ficam no Centro de Convivência; os da manhã e as sessões de GTs ficam nos Locais dos GTs da UFERSA, que incluem salas e auditórios.

Foi incluída a exibição do documentário **A Secadi Voltou!**, em 18/12, das 17h às 18h, no Centro de Convivência. Esse horário coincide com o coffee break no próprio flyer. A programação passa a conter 24 atividades; os identificadores anteriores foram preservados. TypeScript, 23 testes e build passaram. A versão publicada consultada ainda apresentava os locais antigos e não continha o documentário; é necessário publicar o frontend atualizado.


## Nomes na programação — 15/12/2026

As composições das mesas e da abertura, a coordenação do filme e a participação no encerramento foram conferidas nas páginas 3 a 5 de `Programação Angicos.docx.pdf`, da pasta Downloads do Windows. Foram mantidos os locais e horários já aprovados e o item único de 18/12, das 17h às 18h, **Coffee break e exibição do documentário: “A SECADI voltou”**. O total continua em 23 atividades. Marcas de trabalho como “ok” e instruções internas não aparecem no site; as indicações expressas de “a confirmar” foram mantidas para os nomes correspondentes.

TypeScript, os 23 testes, build e verificação no navegador passaram: nomes nas atividades e na impressão, busca por participante, celular sem rolagem horizontal e remoção do documento das rotas e dos links públicos. Alterações locais, pendentes de publicação.


## Ementas dos GTs — 15/12/2026

Foram incluídas integralmente as oito ementas enviadas por Carol Diniz para os GTs **2, 3, 4, 5, 6, 7, 11 e 12**, em 18 parágrafos no campo `syllabus` de `content/groups.json`. O GT 2 veio duplicado na mensagem e foi registrado uma única vez. Os títulos dos GTs 3, 7 e 12 seguem o material enviado: **Hip-Hop e Educação Popular**, **Educação Popular e Educação Inclusiva** e **Educação Popular e Racismo Religioso**. Os números dos 12 GTs foram preservados, mantendo as preferências de inscrição associadas aos mesmos grupos.

A opção “Ler ementa” usa expansão nativa acessível por teclado e clique. Após os complementos recebidos em 16/12, todos os 12 GTs têm ementa fornecida pela organização. TypeScript, 23 testes, build e conferência no navegador passaram, incluindo texto completo, expansão e celular. Alterações locais, pendentes de publicação.


## Complemento das ementas — 16/12/2026

Incluídas as ementas integrais dos GTs **8 — Educação Popular e Direitos Humanos** e **10 — Educação Popular e Territórios Quilombolas**, conforme o texto repassado de Carol Diniz em 15/12, às 22h29. O título do GT 8 e a grafia do GT 10 foram ajustados ao envio. O texto repetido do GT 12 foi comparado integralmente e já era idêntico ao cadastrado; nenhuma duplicação foi criada. Agora há dez ementas, com 22 parágrafos, e faltam somente os textos dos GTs 1 e 9. Os seis testes de conteúdo/rotas e o build passaram. Alterações locais, pendentes de publicação.


## Ementas completas e ajustes na programação — 16/12/2026

Incluídos integralmente os textos dos GTs 1 e 9, recebidos de Carol Diniz às 9h51, em três parágrafos cada. O título do GT 1 passa a **Educação Popular e alfabetização de jovens, adultos e idosos nos territórios**. Agora os 12 GTs têm ementa, com 28 parágrafos no total.

Conforme as correções das 11h36 e 11h42, a atividade de 17/12, das 8h às 10h, passa a **Café da manhã de boas vindas e credenciamento dos participantes**. Rita Potyguara foi retirada da programação de 18/12. No encerramento, os nomes passam a **Zara Figueiredo - Secretária da Secadi**, **Cleber Vieira - Secadi/MEC** e **Juliana Rocha - FAPERN**, mantendo a participação de um representante por GT. Os seis testes de conteúdo/rotas e o build passaram. Alterações locais, pendentes de publicação.


## Grupo oficial de WhatsApp e filiações completas — 16/12/2026

A página inicial mostra o QR code do grupo **Angicos — Informes**, logo abaixo da abertura. O código também é um link clicável, com identificação acessível e abertura em nova aba para acesso pelo celular. O endereço e o caminho da imagem ficam em `event.whatsappGroup`, em `content/event.ts`; o SVG local é `public/images/angicos/whatsapp-informes.svg`. Foi gerado a partir do link fornecido pelo usuário e decodificado independentemente para confirmar o endereço completo, incluindo os parâmetros. Não depende de serviços externos para renderizar o QR code.

Concluídas as filiações da Mesa 1: **Cacique Babau (Rosivaldo Ferreira da Silva) - Liderança indígena do povo Tupinambá de Olivença** e **Mediação: Maria Angélica Paixão Frazão - Secadi/MEC**. A conferência das entradas nominais da programação não encontrou outras ocorrências sem filiação; a indicação coletiva de um representante por GT não conta como nome individual.

TypeScript, os 23 testes e build passaram. A conferência no navegador validou o SVG servido na página e o conteúdo decodificado, o link acessível por teclado, a apresentação em computador/celular e as duas filiações. Nenhuma mensagem foi enviada nem houve entrada no grupo durante os testes. Alterações locais, pendentes de publicação.
