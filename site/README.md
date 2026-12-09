# Angicos — Educação Popular

Site do I Seminário Nacional de Educação Popular em Políticas Educacionais, em Angicos/RN. React, TypeScript e Vite, com navegação entre páginas e geração de HTML para hospedagem estática.

## Executar

Use Node.js 24 ou posterior, dentro de `site`:

```sh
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

O build gera `dist/` com a página inicial e as páginas `/sobre`, `/programacao`, `/grupos-de-trabalho`, `/comite-cientifico`, `/documento-orientador`, `/inscricoes` e `/informacoes`.

`npm run dev` serve o desenvolvimento; `npm run preview` confere o build estático. O formulário usa o SDK do Supabase diretamente no navegador. A hospedagem na Vercel não exige servidor Node permanente nem funções locais de API.

## Conteúdo e identidade

- `content/event.ts`: apresentação e orientações.
- `content/program.json`: dias, horários, participantes e locais.
- `content/groups.json`: temas e coordenações dos GTs.
- `content/committee.json`: composição indicada para o comitê científico.
- `content/pages.ts`: navegação e títulos.
- `content/participation.json`: capacidade de 100 vagas confirmadas e configuração do documento orientador.
- `lib/registration-client.ts`: integração com Supabase.
- `supabase/migrations/`: tabela, permissões e funções PostgreSQL de inscrição.
- `app/globals.css`: estilos, responsividade e impressão.
- `public/images/angicos/`: elementos SVG e réguas de marcas fornecidos para este evento.

Os originais enviados estão em `../references/angicos/` e `../identidadeVisual/angicos/`. O Markdown original e o arquivo ZIP ficam apenas nas referências. A nota técnica em PDF foi disponibilizada como documento orientador após a confirmação do usuário, preservando integralmente o arquivo fornecido.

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

O projeto utiliza apenas a estrutura técnica da base copiada. Conteúdos, mídias, documentos, endpoints, dados e configurações de serviços do evento anterior foram removidos da aplicação. As inscrições de Angicos usam uma implementação própria, com tabela e RPCs separadas no projeto Supabase definido pelo usuário. Não há envio automático de e-mails.

## Inscrições: 100 vagas confirmadas e fila de espera

O formulário coleta nome completo, e-mail e, opcionalmente, instituição/organização. A concordância com o uso dos dados para organizar a participação é obrigatória. Cada e-mail pode ter uma única inscrição, seja confirmada ou na espera. Após o envio, o site apresenta a situação, o protocolo e permite baixar um comprovante.

A capacidade de 100 vagas confirmadas é aplicada no PostgreSQL. A tabela `public.angicos_registrations` reserva `slot` único de 1 a 100 para as inscrições confirmadas. Após preencher essas vagas, o cadastro continua aberto: cada inscrição adicional recebe `slot` nulo e `waitlist_position` positiva e única, em ordem de inscrição. Uma restrição impede registros sem situação ou com vaga e posição de espera ao mesmo tempo. A função de cadastro valida os dados e serializa as gravações em uma transação. Reenvios idempotentes devolvem o mesmo protocolo e situação, sem duplicar vaga ou posição na fila.

A disponibilidade conta somente as vagas confirmadas e mantém `open` e `waitlistOpen` verdadeiros ao atingir 100. O retorno do cadastro inclui `status` (`confirmed` ou `waitlisted`) e `waitlistPosition` (nulo para confirmados). A tela e o comprovante da fila informam a posição e deixam claro que a participação depende da liberação de vaga e da confirmação pela organização. Não há limite adicional configurado para o tamanho da fila, promoção automática, interface de cancelamento ou envio automático de e-mails. A organização pode consultar a fila administrativamente no Table Editor, ordenando `waitlist_position` de forma crescente.

A tabela tem RLS habilitado e acesso direto revogado para `anon` e `authenticated`. O navegador pode executar somente as funções de disponibilidade e cadastro de Angicos. A disponibilidade retorna apenas o total de vagas, as vagas restantes e a situação. Os dados pessoais podem ser consultados administrativamente no Table Editor do Supabase; não há uma listagem pública. Não há banco local nem envio automático de e-mails.

### Preparar o Supabase

Projeto: `juzidoloikzdpqsclvfx`.

As duas migrações já foram aplicadas no projeto informado; não as reaplique. Para preparar um ambiente novo, execute uma vez, nesta ordem, [202612080001_angicos_registrations.sql](supabase/migrations/202612080001_angicos_registrations.sql) e [20261209004648_angicos_registration_waitlist.sql](supabase/migrations/20261209004648_angicos_registration_waitlist.sql) no SQL Editor do ambiente de destino. A primeira cria a tabela e as RPCs; a segunda adiciona a fila de espera sem remover inscrições nem alterar protocolos e vagas confirmadas existentes. A chave publicável configura a aplicação; a criação da estrutura exige acesso administrativo ao projeto.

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

### Estado remoto verificado em 08/12/2026

O projeto `juzidoloikzdpqsclvfx` registrou as migrações `angicos_registrations`, versão `20261209000740`, e `angicos_registration_waitlist`, versão `20261209004746` (horários UTC). A RPC pública e `npm run supabase:check` confirmaram capacidade de 100, 100 vagas restantes e fila de espera habilitada. O teste remoto confirmou 100 vagas e as posições 1 e 2 na espera, com idempotência, duplicidade e proteção dos dados, em uma transação com rollback. A consulta posterior confirmou zero inscrições confirmadas e zero na espera. TypeScript, nove testes locais e build passaram com Node.js 24.22.2. O teste no navegador usou PostgreSQL isolado e conferiu comprovantes distintos, fila no celular e o caso em que a última vaga é ocupada durante o preenchimento do formulário.

O projeto ainda se chama `mec-hiphop` no painel e contém tabelas `h2e_*` preexistentes, preservadas. Angicos utiliza exclusivamente sua própria tabela e suas duas RPCs nesse mesmo projeto Supabase; os dados dos eventos não foram copiados nem combinados.

RLS e revogações de acesso direto foram conferidos. Os advisors sinalizam a ausência intencional de políticas na tabela e a execução pública das duas RPCs privilegiadas, conforme o modelo aprovado. Há também um aviso preexistente sobre `rls_auto_enable`, preservada nesta etapa. Os detalhes e links dos advisors estão nas seções 12 e 13 de [CONTEXTO_E_RETOMADA_ANGICOS.md](../CONTEXTO_E_RETOMADA_ANGICOS.md). A pendência atual é configurar e publicar na Vercel, e conferir o formulário no endereço publicado.

## Documento orientador

Conforme a confirmação do usuário, `NotaTecnicaAngicosRN.pdf` está disponível integralmente em `public/documents/NotaTecnicaAngicosRN.pdf`. A página `/documento-orientador` oferece leitura e download. `content/participation.json` define o título e o caminho do documento; os testes impedem a publicação acidental de PDFs fora dessa configuração. O arquivo original permanece em `../identidadeVisual/angicos/`.
