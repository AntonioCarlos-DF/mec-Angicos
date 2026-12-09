# Angicos — contexto do projeto e instruções de retomada

Registro preparado em **08/12/2026**, com base nas decisões desta conversa e nos arquivos do projeto. Antes de atuar, confira o estado atual dos arquivos e do Supabase: este documento registra a situação na data acima, não substitui a verificação do ambiente.

**Atualização após a retomada, em 08/12/2026 (America/Sao_Paulo):** as migrações foram aplicadas e verificadas no Supabase. A regra atual é **100 vagas confirmadas e fila de espera após o preenchimento**, autorizada pelo usuário e registrada na seção 13. As seções anteriores preservam o histórico. A publicação na Vercel continua pendente.

## 1. Objetivo e diretórios

Construir o site do **I Seminário Nacional de Educação Popular em Políticas Educacionais**, em **Angicos/RN**, de **17 a 19 de dezembro de 2026**.

- Raiz do projeto: `/home/antoniodesk/mec/angicos`.
- Aplicação: `/home/antoniodesk/mec/angicos/site`.
- Projeto usado inicialmente como base técnica: `/home/antoniodesk/mec/hiphop`.

O usuário esclareceu expressamente que este é um site completamente novo: o projeto anterior serve **somente como esqueleto técnico**. Não restaurar conteúdo, identidade, mídias, documentos, credenciais, dados ou integrações do evento anterior. O projeto de origem foi preservado; as alterações foram feitas em `angicos`.

Não reconstruir do zero o trabalho já concluído. Continuar a implementação existente.

## 2. Materiais fornecidos e decisões sobre conteúdo

Arquivos originais informados pelo usuário no Windows:

```text
C:\Users\anton\Downloads\drive-download-20261208T212628Z-1-001.zip
C:\Users\anton\Downloads\Programação Angicos.docx.md
```

Eles foram acessados em `/mnt/c/Users/anton/Downloads/` e preservados no projeto:

| Material | Local no projeto |
| --- | --- |
| ZIP original | `references/angicos/identidade-original.zip` |
| Programação original em Markdown | `references/angicos/programacao-original.md` |
| Arquivos visuais extraídos, Illustrator e nota técnica | `identidadeVisual/angicos/` |
| Artes usadas pela aplicação | `site/public/images/angicos/` |
| Fontes Rawline locais e licença | `site/public/fonts/rawline/` |

Decisões já tomadas:

- As datas adotadas são **17 a 19/12/2026**. O cabeçalho e as atividades do Markdown usam essas datas; a apresentação do mesmo Markdown menciona 16 a 18/12. A nota técnica em PDF confirma 17 a 19/12.
- A programação foi transcrita em três dias, com **23 atividades**. Há **12 GTs** e **18 nomes indicados** para o comitê científico.
- A agenda é apresentada como preliminar. Locais indefinidos e indicações de confirmação foram preservados como pendências, sem inventar endereços, cargos ou nomes.
- A composição do comitê é indicada como sujeita à confirmação, conforme o próprio documento de trabalho.
- O **GT 3 de Angicos** consta no novo documento como “Hip Hop e Educação Popular”. Sua presença vem do material novo; não é conteúdo reaproveitado do site anterior.
- O Markdown original contém tarefas internas e não foi disponibilizado na área pública do site.

### Documento orientador: confirmado pelo usuário

O usuário confirmou explicitamente: **usar `NotaTecnicaAngicosRN.pdf` como documento orientador**. Não perguntar novamente qual arquivo utilizar.

- Original: `identidadeVisual/angicos/NotaTecnicaAngicosRN.pdf`.
- Cópia pública integral: `site/public/documents/NotaTecnicaAngicosRN.pdf`.
- Página: `/documento-orientador`.
- A página oferece leitura e download.
- Configuração: `site/content/participation.json`.

A cópia publicada foi conferida como idêntica ao original. O arquivo fornecido contém indicações de revisão; sua disponibilização foi confirmada pelo usuário, e ele não foi reescrito ou sanitizado automaticamente.

## 3. Identidade visual obrigatória

O usuário pediu para seguir **à risca** a identidade enviada.

- Vermelho predominante: `#a81916`.
- Branco como segunda cor principal.
- O azul `#344596` existe em um pequeno detalhe do vetor original; não ampliar esse detalhe para grandes fundos ou criar uma nova paleta azul.
- Textos da interface em **Rawline**, identificada no PDF fornecido. Os pesos 400 a 900 foram instalados localmente, com licença e créditos.
- O lettering **Chinese Rocks** do título permanece nos vetores originais, convertido em curvas. Não substituir a assinatura por uma imitação tipográfica ou por uma marca inventada.
- Assinatura principal: `ElementosAngicos-01.svg`, aplicada no cabeçalho, na abertura e no rodapé.
- A composição ilustrada e os demais elementos são os arquivos originais, com cores e proporções preservadas.
- A faixa decorativa repete unidades completas de `ElementosAngicos-15.svg`, sem recorte vertical do desenho.

### Rodapé: hierarquia aprovada

O usuário pediu uma organização semelhante à do projeto de referência, mas mantendo as marcas de Angicos:

1. **Ministério da Educação e Governo do Brasil separados das demais instituições, maiores e em destaque na faixa superior.**
2. Abaixo, em escala menor: Memorial Paulo Freire; Governo do RN/SEEC; Secretaria Municipal de Educação de Angicos; UFERSA.

A implementação está em `site/components/institutional-brands.tsx`. Ela usa janelas SVG da própria régua PNG fornecida, com `clipPath` para impedir que fragmentos de marcas vizinhas apareçam nas margens. Não redesenha nem recolore as marcas.

No computador, MEC e Governo aparecem lado a lado, acima das quatro instituições. No celular, as marcas federais ficam uma abaixo da outra e as demais em duas colunas.

## 4. Áreas e funcionalidades já implementadas

Carol Diniz solicitou, em mensagem repassada pelo usuário:

- apresentação do evento;
- programação;
- documento orientador;
- campo para inscrições;
- **100 inscrições**.

A aplicação atual tem oito páginas:

| Endereço | Conteúdo |
| --- | --- |
| `/` | Abertura, apresentação e acessos para programação, documento e inscrições |
| `/sobre` | Apresentação e proposta do seminário |
| `/programacao` | Agenda por dia, busca, participantes, locais e impressão |
| `/grupos-de-trabalho` | Busca e detalhes dos 12 GTs |
| `/comite-cientifico` | Composição indicada no documento |
| `/documento-orientador` | Leitura e download do PDF confirmado |
| `/inscricoes` | Formulário, disponibilidade, confirmação e comprovante |
| `/informacoes` | Locais e perguntas frequentes |

O formulário coleta nome completo, e-mail e, opcionalmente, instituição/organização/coletivo. Exige concordância com o uso dos dados para organizar a participação. Prevê uma inscrição por e-mail, protocolo e download de comprovante em texto. **Não há envio automático de e-mails.**

## 5. Arquitetura aprovada: Vercel + Supabase

O usuário definiu expressamente:

> As inscrições devem ir para um banco Supabase, em arquitetura serverless, com a Vercel como hospedagem.

Portanto:

- Frontend em React 18, TypeScript e Vite.
- Site estático na Vercel.
- SDK `@supabase/supabase-js` no navegador.
- Regras de inscrição e limite de vagas no PostgreSQL do Supabase, chamadas por RPC.
- Não restaurar o backend Node/SQLite criado provisoriamente antes dessa definição. Ele foi removido; o banco local estava vazio e também foi removido.
- Não exigir servidor Node permanente, volume de disco persistente ou uma API local para as inscrições.
- Não impor login aos participantes sem uma nova solicitação: o fluxo atual é de inscrição pública.

### Projeto Supabase

```text
Project ref: juzidoloikzdpqsclvfx
URL: https://juzidoloikzdpqsclvfx.supabase.co
```

Variáveis utilizadas:

```dotenv
VITE_SUPABASE_URL=https://juzidoloikzdpqsclvfx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<chave publicável fornecida pelo usuário>
```

O usuário já forneceu a chave publicável e ela foi configurada em `site/.env.local`, ignorado pelo Git. **Não é necessário pedi-la novamente se esse arquivo estiver presente.** O modelo sem a chave real está em `site/.env.example`.

Não copiar credenciais para este documento, não colocar chaves secretas ou `service_role` no frontend e não reutilizar configurações do evento anterior.

### Configuração da Vercel

| Campo | Valor |
| --- | --- |
| Root Directory | `site` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Node.js para build | 24 ou posterior |
| Variáveis | `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` |

As variáveis precisam estar configuradas antes do build. Após alterá-las na Vercel, um novo deploy deve incorporá-las ao frontend. `site/vercel.json` já contém build, diretório de saída e URLs sem `.html`.

**Nenhum deploy da Vercel foi realizado nesta conversa.**

## 6. Banco de dados: implementação preparada

Migração existente:

```text
site/supabase/migrations/202612080001_angicos_registrations.sql
```

Ela cria:

- tabela `public.angicos_registrations`;
- RPC `public.angicos_registration_availability()`;
- RPC `public.angicos_register(text, text, text, boolean, uuid)`.

Regras implementadas e testadas localmente:

- 100 posições únicas, com `slot` restrito ao intervalo de 1 a 100: a própria tabela não permite mais de 100 registros;
- transação com bloqueio durante o cadastro para serializar gravações;
- e-mail normalizado e único;
- validação dos dados e da concordância;
- reenvio com o mesmo identificador devolve o mesmo protocolo, sem ocupar outra vaga;
- rejeição de reutilização do identificador com outros dados;
- RLS habilitado e acesso direto à tabela revogado para `anon` e `authenticated`;
- acesso público somente às RPCs específicas, com parâmetros validados e `search_path` fixo;
- consulta de disponibilidade retorna apenas capacidade, vagas restantes e situação;
- lista de participantes e dados pessoais não são públicos.

As funções privilegiadas têm finalidade delimitada para essa inscrição pública. Ao revisar permissões, preservar esse modelo de acesso e não liberar leitura geral da tabela como solução para um erro de permissão.

## 7. Situação exata na interrupção da conversa

### Concluído

- Site de Angicos implementado com a identidade enviada.
- Conteúdo do evento anterior removido.
- MEC e Governo em destaque, separados das demais marcas.
- Documento orientador confirmado e disponível no site.
- Formulário adaptado ao SDK Supabase e à hospedagem estática na Vercel.
- Migração SQL preparada e validada em PostgreSQL local em memória, com PGlite.
- Testes de TypeScript, oito testes automatizados e compilação passaram na última execução relevante.
- Conferências no navegador passaram para cadastro, comprovante, duplicidade, encerramento em 100 vagas, indisponibilidade, documento e rodapé. As gravações desses testes ficaram em PostgreSQL local de teste, não no Supabase remoto.

### Pendente: aplicar e verificar a migração no Supabase real

O último `npm run supabase:check` respondeu:

```text
MIGRATION_REQUIRED: a função de disponibilidade de Angicos ainda não existe no Supabase.
```

Isso foi o estado verificado naquele momento. Não assumir que continua igual: consultar novamente antes de agir.

O usuário instalou e conectou o plugin Supabase e autorizou continuar. A verificação confirmou:

- plugin instalado e habilitado;
- conexão registrada como `Primary`;
- permissões registradas de leitura e escrita de banco e projetos, entre outras.

**O impedimento restante foi desta conversa:** apesar da instalação e autorização confirmadas, nenhuma ferramenta SQL/projetos do Supabase apareceu entre as ferramentas disponíveis para o agente. Portanto, não foi possível aplicar a migração remotamente. Não confundir esse problema com ausência de instalação ou pedir ao usuário para reinstalar/reautorizar sem verificar o estado atual.

Foi orientado abrir uma nova conversa no mesmo projeto para carregar as ferramentas. Esse é o motivo deste documento.

**Não foi confirmado que as inscrições reais estejam ativas. Não afirmar que a migração foi aplicada ou que o site foi publicado.**

## 8. Próxima ação: retomar daqui

1. Ler este arquivo e `site/README.md`. Conferir instruções locais aplicáveis, os arquivos atuais e as skills Supabase disponíveis na nova sessão.
2. Descobrir as ferramentas realmente disponíveis. O usuário já autorizou testar a conexão e aplicar a estrutura das inscrições no projeto informado; não pedir novamente autorização para essa mesma etapa.
3. Confirmar o acesso ao projeto **`juzidoloikzdpqsclvfx`**. Não modificar outro projeto.
4. Consultar o esquema atual e verificar se a tabela e as duas RPCs já existem. Se houver estrutura ou dados inesperados, inspecionar antes de alterar; não apagar inscrições existentes.
5. Se necessário, aplicar a migração já preparada com a ferramenta adequada do Supabase. Não recriar o site, trocar o banco, reintroduzir SQLite ou criar uma migração duplicada sem necessidade.
6. Verificar a disponibilidade pela RPC e executar `npm run supabase:check` com as variáveis existentes.
7. Conferir RLS, permissões da tabela, permissões das RPCs e os advisors disponíveis, corrigindo problemas pertinentes ao modelo de inscrição pública.
8. Preservar as 100 vagas reais. Para testes de gravação, usar ambiente isolado ou transação com rollback; não deixar inscrições fictícias no projeto remoto.
9. Informar o resultado real: migração aplicada ou já existente, capacidade e disponibilidade verificadas, e eventuais pendências de configuração da Vercel. Não declarar deploy sem executá-lo e verificá-lo.

Se as ferramentas ainda não aparecerem, explicar o impedimento técnico verificado. A alternativa preparada é executar a migração no [SQL Editor do projeto](https://supabase.com/dashboard/project/juzidoloikzdpqsclvfx/sql/new). Não pedir uma chave secreta para colocar no frontend.

## 9. Arquivos principais

Todos os caminhos abaixo são relativos à raiz `angicos`.

| Arquivo | Responsabilidade |
| --- | --- |
| `site/README.md` | Execução, conteúdo e configuração Supabase/Vercel |
| `site/components/event-site.tsx` | Páginas e composição do site |
| `site/components/institutional-brands.tsx` | Separação e hierarquia das marcas |
| `site/components/registration-form.tsx` | Formulário, estados e comprovante |
| `site/lib/registration-client.ts` | Cliente Supabase e RPCs |
| `site/content/pages.ts` | Rotas, navegação e títulos |
| `site/content/event.ts` | Apresentação e perguntas frequentes |
| `site/content/program.json` | Agenda |
| `site/content/groups.json` | GTs |
| `site/content/committee.json` | Comitê científico |
| `site/content/participation.json` | Capacidade exibida e documento orientador |
| `site/app/globals.css` | Identidade, layout, responsividade e impressão |
| `site/scripts/check-supabase.mjs` | Diagnóstico remoto sem gravação |
| `site/scripts/registration-database.test.mjs` | Testes do SQL em PostgreSQL local |
| `site/scripts/registration-client.test.mjs` | Testes do cliente Supabase |
| `site/scripts/site.test.mjs` | Rotas, conteúdo e materiais públicos |
| `site/vercel.json` | Configuração de hospedagem estática |

## 10. Comandos de verificação

Executar dentro de `/home/antoniodesk/mec/angicos/site`, com Node.js 24 ou posterior:

```sh
npm run typecheck
npm test
npm run build
npm run supabase:check
```

`npm test` usa PostgreSQL local em memória e não preenche vagas no banco real. `npm run supabase:check` consulta a disponibilidade remota e não cadastra participantes.

Neste ambiente foram encontrados Node.js 24.13.1 e 24.22.2 em `~/.nvm/versions/node/`. O shell padrão do agente também tinha Node.js 20, portanto verificar a versão antes dos comandos. Um exemplo já utilizado:

```sh
PATH=/home/antoniodesk/.nvm/versions/node/v24.22.2/bin:$PATH npm test
```

O repositório estava sem commits e com os arquivos do projeto não rastreados na última consulta. Não presumir que houve commit, push ou publicação. Preservar o `.git` de Angicos e não substituir pelo histórico do projeto usado como referência.

## 11. Prompt para a nova conversa

Copie e envie este prompt na nova conversa aberta no mesmo projeto:

```text
Leia integralmente /home/antoniodesk/mec/angicos/CONTEXTO_E_RETOMADA_ANGICOS.md e o arquivo site/README.md antes de agir. Continue o trabalho existente a partir da seção “Próxima ação: retomar daqui”, preservando as decisões aprovadas e a identidade visual de Angicos.

O Supabase já foi instalado e conectado pelo usuário. Descubra as ferramentas disponíveis nesta nova sessão, confirme acesso ao projeto juzidoloikzdpqsclvfx e verifique o estado do banco. Se ainda faltar a estrutura de inscrições, aplique a migração existente site/supabase/migrations/202612080001_angicos_registrations.sql. Essa etapa já foi autorizada na conversa anterior. Preserve inscrições existentes e não crie registros fictícios permanentes no banco real.

Valide as RPCs, as permissões e o limite de 100 inscrições; execute npm run supabase:check e os testes pertinentes com Node.js 24+. A arquitetura aprovada é frontend estático na Vercel com supabase-js e regras no PostgreSQL, sem servidor Node permanente ou SQLite. Use as variáveis já existentes em site/.env.local, sem exibir seus valores.

Não refaça o site, não recupere conteúdos do evento anterior e não peça novamente decisões já registradas neste documento. Confirme o que realmente foi concluído e descreva qualquer impedimento técnico concreto. Não afirme que houve deploy ou ativação das inscrições sem verificar.
```

## 12. Resultado da retomada — Supabase verificado

Verificação realizada em **08/12/2026 (America/Sao_Paulo)**, por meio das ferramentas do plugin Supabase, disponíveis nesta sessão.

- Projeto confirmado pelo identificador **`juzidoloikzdpqsclvfx`**, em estado `ACTIVE_HEALTHY`.
- O nome atual no painel é **`mec-hiphop`**. O banco já continha três tabelas `h2e_*`, preservadas integralmente. A estrutura de Angicos é própria e separada por tabela e RPCs, mas compartilha esse projeto Supabase; portanto, a referência anterior a um banco novo e independente não descreve o ambiente remoto encontrado.
- Antes da alteração, não existiam a tabela nem as RPCs de Angicos; `supabase:check` confirmou `MIGRATION_REQUIRED`.
- Aplicado o conteúdo integral de `site/supabase/migrations/202612080001_angicos_registrations.sql`, sem criar outra migração local. O Supabase registrou a migração `angicos_registrations` na versão **`20261209000740`** (horário UTC).
- Confirmadas a tabela `public.angicos_registrations` e as duas RPCs, com `search_path` vazio e concessões explícitas de execução a `anon` e `authenticated`; sem concessão a `PUBLIC`.
- RLS habilitado. `anon` e `authenticated` não têm permissões de SELECT, INSERT, UPDATE, DELETE ou TRUNCATE na tabela. Não há políticas que liberem os dados pessoais nem triggers de envio de e-mail na tabela de Angicos.
- Confirmadas as restrições de posição única entre 1 e 100, e-mail único, identificador de requisição único e os demais limites dos campos.

### Testes e disponibilidade

- Node.js **24.22.2**: `npm run typecheck`, os **8 testes** de `npm test` e `npm run build` passaram.
- `npm run supabase:check`, usando `.env.local` sem exibir valores, passou: **capacidade 100, vagas restantes 100**.
- Teste remoto em uma única transação, como `anon`, validou cadastro e protocolo, normalização de e-mail, idempotência, duplicidade, rejeição de identificador reutilizado com outros dados, consentimento, e-mail inválido, bloqueio de leitura direta e encerramento ao atingir as 100 posições.
- A transação terminou com **ROLLBACK**. A consulta posterior confirmou **zero inscrições de Angicos, 100 vagas disponíveis e inscrições abertas na RPC**. Nenhum registro fictício permaneceu no banco real.

### Advisors

Os advisors de desempenho e saúde não apresentaram ocorrências na consulta desta retomada. O advisor de segurança foi consultado antes e depois da migração:

- [RLS sem políticas](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy): informação esperada para a tabela privada de Angicos, cujo acesso direto foi revogado.
- [RPCs privilegiadas acessíveis a visitantes](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable) e [a usuários autenticados](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable): avisos esperados para as duas funções públicas delimitadas pelo modelo aprovado. Foram conferidos parâmetros, retorno, permissões e `search_path`; não foram criadas políticas de leitura geral nem exigência de login.
- A função preexistente `public.rls_auto_enable()` também recebe esses avisos de execução privilegiada. Ela retorna `event_trigger`, tem `search_path=pg_catalog` e não faz parte da migração de Angicos. Foi inspecionada e preservada, junto da estrutura preexistente. Portanto, não declarar que o projeto inteiro está sem avisos de segurança.

### Pendência atual

**Publicação na Vercel.** Nenhum deploy foi executado nesta retomada. Configurar o projeto com raiz `site`, Node.js 24+, build `npm run build`, saída `dist` e as duas variáveis publicáveis antes do build, conforme `site/README.md`. O banco está preparado; o endereço público e o formulário publicado ainda precisam ser verificados após o deploy. Não reaplicar a migração apenas porque as seções históricas deste documento registram a pendência anterior.

## 13. Regra atual: 100 vagas confirmadas e fila de espera

Em 08/12/2026, o usuário autorizou manter 100 inscrições com vaga e permitir novos cadastros na fila de espera após esse limite. Esta seção substitui a regra anterior de encerrar todos os cadastros ao atingir 100.

- Criada pela CLI a migração `site/supabase/migrations/20261209004648_angicos_registration_waitlist.sql` e aplicada no projeto **`juzidoloikzdpqsclvfx`**. O histórico remoto registrou `angicos_registration_waitlist`, versão **`20261209004746`** (UTC). Não reaplicar as migrações existentes.
- A tabela mantém `slot` único entre 1 e 100 para confirmados. A fila usa `waitlist_position` positiva e única, com `slot` nulo. Uma restrição exige exatamente uma dessas situações em cada registro. Nenhuma inscrição existente é apagada ou perde vaga/protocolo na migração.
- O mesmo bloqueio transacional serializa a atribuição de vagas e posições na fila. E-mail único e identificador idempotente valem para as duas situações.
- A RPC de disponibilidade conta apenas `slot` não nulo. Ao esgotar vagas, retorna `remaining: 0`, `open: true`, `waitlistOpen: true`; o formulário continua habilitado.
- A RPC de cadastro retorna protocolo, data, `status: confirmed | waitlisted` e `waitlistPosition`, nulo para confirmados. O frontend valida a situação antes de mostrar uma confirmação.
- Página inicial, página de inscrições e perguntas frequentes explicam a fila. Tela final e comprovante distinguem vaga confirmada de espera e mostram a posição recebida. Estar na espera depende de liberação de vaga e confirmação pela organização. A fila não tem limite adicional configurado; não há promoção automática, cancelamento pelo site ou envio automático de e-mails.
- Consulta administrativa: na tabela `public.angicos_registrations`, os registros com `slot` preenchido estão confirmados; os registros com `waitlist_position` preenchido estão na espera, ordenada por esse campo. Não foi criada listagem pública de participantes.

### Verificações da fila

- TypeScript, **9 testes** e build passaram com Node.js **24.22.2**. Os testes de banco incluem preservação de inscrição criada antes da migração, 100 vagas confirmadas, espera em posições 1 e 2, reenvio sem duplicação de posição, e-mail duplicado e restrições de integridade.
- Teste no navegador com PostgreSQL isolado conferiu o formulário aberto após 100 vagas, posição na espera, conteúdo dos comprovantes baixados, celular, indisponibilidade e o caso em que a última vaga é ocupada enquanto outra pessoa preenche o formulário.
- Teste remoto como `anon`, numa única transação, confirmou **100 inscrições com vaga e 2 na espera**. A transação terminou com **ROLLBACK** e a consulta posterior confirmou **0 confirmados, 0 na espera, 100 vagas livres**. Nenhum registro fictício ficou no Supabase.
- `npm run supabase:check` passou com a chave publicável existente, sem expor seu valor, e confirmou a fila habilitada.
- RLS continua habilitado, sem acesso direto de `anon` e `authenticated` à tabela; as RPCs mantêm `search_path` vazio e concessões explícitas. Advisors de desempenho sem ocorrências; segurança manteve apenas os avisos já explicados na seção 12, incluindo [execução pública intencional das RPCs](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable).
- **Vercel permanece pendente:** nenhum deploy foi realizado. Publicar o build atualizado com as variáveis já documentadas e conferir o formulário no endereço público.
