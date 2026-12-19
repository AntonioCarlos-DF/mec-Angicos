# Angicos — contexto do projeto e instruções de retomada

Registro preparado em **08/12/2026**, com base nas decisões desta conversa e nos arquivos do projeto. Antes de atuar, confira o estado atual dos arquivos e do Supabase: este documento registra a situação na data acima, não substitui a verificação do ambiente.

**Estado atual em 12/12/2026 (America/Sao_Paulo):** o usuário confirmou `https://seminarioeducacaopopular.mec.gov.br/` como domínio principal do site e dos links enviados por e-mail. Configuração local e build atualizados; publicação e acesso público ainda precisam ser verificados. O relay apresenta timeout TCP na porta 25 e há uma tentativa anterior com resultado desconhecido, preservada no diário. Ver seção 22 antes de retomar os envios ou alterar o domínio novamente.

**Atualização em 09/12/2026 (America/Sao_Paulo):** as cinco migrações foram aplicadas e verificadas no Supabase. A regra atual é **100 vagas confirmadas e fila de espera**, com nome, e-mail, organização e três preferências de GT obrigatórias. O envio local de e-mails foi implementado a pedido do usuário, com remetente `eventossecadi@mec.gov.br` confirmado pelo usuário; ainda depende da chave administrativa local. A seção 20 registra a atualização mais recente, incluindo a retirada do PDF da área pública; as anteriores preservam o histórico. A URL informada pelo usuário é `https://seminario-angicos.vercel.app/`; o frontend atualizado ainda precisa ser publicado.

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

## 14. Atualização de 09/12/2026: GTs obrigatórios e envio local de e-mails

O usuário solicitou cinco campos obrigatórios: nome completo, e-mail, GT desejado, segunda opção e terceira opção. Depois autorizou replicar o envio de e-mails do H2E para rodar no seu próprio PC. Confirmou a URL `https://seminario-angicos.vercel.app/` e, em seguida, confirmou `eventossecadi@mec.gov.br` como remetente de Angicos.

### Formulário e banco

- A instituição opcional foi retirada do formulário. As três opções são listas com os 12 GTs de Angicos, sem repetição entre as preferências. Nome, e-mail, três GTs e consentimento são obrigatórios. As opções aparecem na tela final e no comprovante.
- Aplicada `site/supabase/migrations/20261209121616_angicos_registration_gt_preferences.sql`, registrada remotamente como `angicos_registration_gt_preferences`, versão `20261209123407` (UTC).
- `gt_first`, `gt_second` e `gt_third` armazenam os números de 1 a 12, distintos e obrigatórios nas novas inscrições. A RPC usa os parâmetros `p_full_name`, `p_email`, `p_gt_first`, `p_gt_second`, `p_gt_third`, `p_consent` e `p_request_id`, e devolve também `gtChoices` em ordem de preferência. Mudança de preferências com o mesmo identificador é rejeitada. A assinatura antiga sem GTs foi removida.
- A migração preserva inscrições históricas sem inventar opções: apenas as linhas anteriores recebem `gt_choices_required=false`; o padrão para novos registros é `true`. `institution` permanece no banco somente para preservar dados anteriores.
- As preferências não fazem distribuição automática de participantes nem reserva de vagas por GT. A regra geral continua sendo 100 confirmados e fila de espera.

### E-mails no PC

- Aplicada `site/supabase/migrations/20261209121902_angicos_registration_email_delivery.sql`, registrada remotamente como `angicos_registration_email_delivery`, versão `20261209123410` (UTC).
- Adicionadas colunas de controle de envio e índice para pendências. O processo local consulta apenas `angicos_registrations`, com chave administrativa. RLS e bloqueio de acesso direto público continuam ativos.
- Implementação em `site/scripts/send-mec-confirmations.mjs` e `site/scripts/email/`. A referência técnica foi o script local SMTP do H2E; não foi restaurado seu servidor HTTP. Não foram copiadas credenciais, remetente ou conteúdo do outro evento.
- Node.js 24+ consulta o Supabase e Python 3 usa o relay `relaysistemas.mec.gov.br:25`. O perfil local segue a configuração encontrada no H2E: `MEC_RELAY_TLS=off`, sem STARTTLS. A checagem inicial em `auto` encontrou certificado autoassinado. Para TLS validado, usar `required` e a CA institucional em `MEC_RELAY_CA_FILE`.
- A conexão e SMTP NOOP passaram no perfil local. Nenhum e-mail foi enviado e não foi comprovada a autorização de retransmissão para o futuro remetente.
- `.env.email.local` foi criado neste PC, ignorado pelo Git e com permissões 0600. Contém a URL confirmada, o perfil do relay e o remetente/resposta `eventossecadi@mec.gov.br`, com a chave administrativa ainda pendente. O modelo compartilhável é `site/.env.email.example`. Não copiar a chave administrativa para variáveis `VITE_*`, Git ou Vercel.
- **Pendências para enviar:** preencher `SUPABASE_SECRET_KEY` localmente e confirmar a autorização de retransmissão para `eventossecadi@mec.gov.br`. `REGISTRATION_EMAIL_FROM` já está configurado como `Seminário Angicos <eventossecadi@mec.gov.br>` e `REGISTRATION_EMAIL_REPLY_TO` usa o mesmo endereço, conforme a confirmação do usuário. A chave publicável já existente não permite ler a lista de destinatários.
- `npm run email:preview` gera as duas prévias em `site/.data/`. `npm run registrations:mec:check` verifica a conexão sem enviar. Depois de configurar, `npm run registrations:mec:once` envia um lote; `npm run registrations:mec:watch` consulta a cada 30 segundos enquanto o PC/terminal estiverem ativos. `Ctrl+C` encerra. É possível filtrar com `-- --email=destinatario@exemplo.com`.
- Os e-mails distinguem confirmação e espera, mostram protocolo, posição quando aplicável, preferências e links do site. A assinatura PNG é renderizada do SVG original `ElementosAngicos-01.svg`, com cores e proporções preservadas.
- Lock e diário persistente em `.data/` evitam dois processos no mesmo diretório e reenvio após aceitação com falha de sincronização do banco. A marca `sending` antes do SMTP impede repetição automática quando o resultado é incerto. Não apagar o diário; seguir a recuperação documentada no README. Usar uma única instância por vez, sem rodar cópias em computadores diferentes. `sent` significa aceitação pelo relay, não entrega confirmada na caixa postal.

### Verificações e pendências

- TypeScript, build e **16 testes** passaram com Node.js 24.22.2. Testes SMTP usaram simulação, sem mensagens reais. O teste no navegador usou PostgreSQL isolado e confirmou os cinco campos obrigatórios, bloqueio de repetição de GT, comprovante com preferências, 100 vagas e espera, e as prévias de e-mail no celular.
- Teste remoto em uma única transação validou GTs ausentes, repetidos e inválidos, persistência em ordem, idempotência, 100 confirmações e uma inscrição na espera, bloqueio de leitura pública e atualização administrativa do estado do e-mail. Finalizou com **ROLLBACK**: zero inscrições, 100 vagas disponíveis, nenhuma pendência de e-mail fictícia. `npm run supabase:check` passou.
- Advisors de desempenho sem ocorrências. Segurança manteve os mesmos avisos documentados nas seções anteriores: [RLS sem políticas](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy), [RPCs privilegiadas públicas](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable) e [autenticadas](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable), além da função preexistente `rls_auto_enable`. Não liberar leitura geral para resolver esses avisos.
- **Publicar o frontend atualizado:** a RPC antiga sem GTs foi retirada, portanto o formulário anterior precisa do novo build. Nenhum commit, push ou deploy foi realizado pelo agente nesta atualização. O Git já tinha o primeiro commit do usuário (`47a93b3`) antes dessas alterações; não presumir mais repositório sem commits.
- Nenhum processo de envio ficou rodando. Após preencher a chave local, conferir a autorização do relay para o remetente confirmado e iniciar o comando no PC.


## 15. Comprovante somente por e-mail

Após preencher a chave administrativa local, o usuário confirmou o recebimento de um e-mail real e solicitou retirar o botão “Baixar comprovante”. A tela final agora mantém situação, protocolo e preferências de GT e informa que o comprovante será enviado ao e-mail informado, recomendando conferir o spam. A função de geração/download do TXT foi removida. A apresentação da inscrição, as perguntas frequentes e o README foram alinhados à nova regra. O recebimento relatado pelo usuário não deve ser confundido com disparos feitos pelo agente. Publicar o novo frontend na Vercel para disponibilizar essa alteração.

O usuário também solicitou informar que as mensagens são automáticas e não devem ser respondidas. O aviso “Este é um e-mail automático. Por favor, não responda a esta mensagem.” foi incluído nos modelos de confirmação e fila de espera, tanto no texto simples quanto no HTML. Reiniciar o processo local de envio para carregar o modelo atualizado; não reenviar mensagens anteriores somente por essa mudança.


## 16. Página de participantes — fotos pendentes

O usuário informou que Zara pediu fotos dos participantes, como no H2E. A referência consultada no projeto anterior é a galeria de palestrantes/convidados, não uma listagem das inscrições. Nos materiais de Angicos e nos arquivos com nomes relacionados em Downloads não foram encontradas fotos dos convidados.

Foi preparada `/participantes`, adicionada ao menu, com busca por nome, cartões de retratos e links para as atividades. `site/content/participants.ts` deriva nomes e cargos da programação de Angicos e reúne ocorrências da mesma pessoa; não consulta o Supabase. O componente é `site/components/participant-gallery.tsx`. Os títulos incompletos do documento não foram completados por suposição. A navegação foi adaptada para acomodar a página adicional.

O mapa `participantPhotos` está vazio: **nenhum retrato foi incluído nem reaproveitado do H2E**. Os cartões mostram iniciais e “Foto a divulgar”, inclusive em caso de falha da imagem. Quando o usuário indicar os arquivos/fontes, colocar as fotos em `site/public/images/angicos/participantes/` e preencher caminho, dimensões e crédito no mapa, conferindo as identidades. A pergunta sobre a pasta/ZIP ou busca em fontes oficiais foi apresentada ao usuário e continua necessária para concluir a galeria de fotos.

TypeScript, build e os seis testes de conteúdo/rotas passaram, incluindo a nova rota e consistência dos participantes com a agenda. O estado é de estrutura pronta e retratos pendentes; não declarar que as fotos foram adicionadas. Não foi feito deploy pelo agente.


## 17. Programação e GTs simplificados para publicação

O usuário pediu retirar participantes e mediação de todos os itens da programação, por haver mudanças e falta de confirmação para publicação. A agenda agora mostra somente horário, título e local, inclusive na impressão, e sua busca não indexa os nomes das pessoas. Na página dos GTs, os itens mostram apenas número e título; coordenações, locais, explicações e controles de expansão foram retirados. A busca de GTs considera apenas número/nome. A lista de escolhas da inscrição permanece com os mesmos 12 temas. Dados e materiais de referência foram preservados. Essa solicitação tratou das páginas Programação e Grupos de Trabalho; não removeu a página Participantes nem o Comitê Científico.


## 18. Participantes/palestrantes temporariamente ocultos

O usuário repassou o pedido de Carol Diniz para ocultar a aba de palestrantes, pois não será possível obter as fotos por enquanto. A página chamada “Participantes” neste projeto foi retirada do menu, do roteamento público e da geração do build. O componente `site/components/participant-gallery.tsx` e o arquivo `site/content/participants.ts` permanecem preservados para reativação quando a organização fornecer o material. Não reativar a aba automaticamente nem buscar fotos sem nova orientação. Publicar o novo build na Vercel para efetivar a mudança.


## 19. 404 personalizada, Organização obrigatória e aviso de custos

O usuário solicitou uma 404 própria, o campo “Organização” obrigatório após o e-mail e a frase “Os custos de participação no evento são de responsabilidade do participante.” na página de inscrições. Os três ajustes foram implementados.

- `site/public/404.html` usa a identidade original (Rawline, vermelho/branco, assinatura e ilustração), funciona sem JavaScript e inclui retorno ao início e acesso à programação. O build entrega `dist/404.html`, reconhecido nativamente pela Vercel, sem rewrite geral para a home. O middleware Vite também responde com status 404 para páginas desconhecidas em dev e preview, preservando arquivos estáticos e páginas válidas. Verificados GET/HEAD, links, navegação, imagens e versões desktop/celular.
- “Organização” é obrigatória, com até 200 caracteres. É validada no navegador e na RPC e armazenada na coluna `institution`, reutilizando a estrutura existente. A confirmação e os e-mails mostram o valor.
- Migração local criada pela CLI: `site/supabase/migrations/20261209204836_angicos_registration_required_organization.sql`. Aplicada em `juzidoloikzdpqsclvfx` como `angicos_registration_required_organization`, versão remota `20261209205618` (UTC). A RPC agora inclui `p_organization`; a assinatura anterior sem esse parâmetro foi retirada.
- As duas inscrições existentes foram preservadas sem organização inventada. Apenas as anteriores recebem `organization_required=false`; novas linhas recebem `true`. Idempotência compara também a organização; não é possível reutilizar o identificador com outro valor.
- A frase sobre custos foi incluída na apresentação da página de inscrições, junto às orientações próximas ao formulário.
- TypeScript, build e **18 testes** passaram. O teste de navegador usou PostgreSQL isolado e confirmou Organização obrigatória, bloqueio do envio vazio, persistência, confirmação e presença do aviso de custos. O teste remoto foi revertido integralmente: **2 inscrições preservadas, 98 vagas disponíveis, 0 registros de teste**, sem e-mails enviados pelo agente.
- Advisors mantiveram os mesmos avisos de RLS sem políticas e RPCs privilegiadas públicas documentados anteriormente; desempenho sem ocorrências. RLS e permissões limitadas das RPCs foram conferidos.
- Publicar o frontend atualizado na Vercel e reiniciar o processo local de e-mails para carregar a consulta de organização e o modelo atualizado. Nenhum commit, push, deploy ou disparo de e-mails foi feito pelo agente nesta etapa.


## 20. Documento retirado do ar, nome da praça e Parceria

O usuário repassou a correção de Carol Diniz: **`NotaTecnicaAngicosRN.pdf` não é o documento orientador**, contém anotações internas e ementas não finais e deve sair do ar. Essa orientação substitui a autorização histórica da seção 2. Não pedir novamente qual documento usar nem republicar a nota técnica automaticamente.

- `site/content/participation.json` agora usa `document: null`. A página `/documento-orientador` e o cartão na página inicial mostram **Em breve**; os links para ler/baixar o PDF foram retirados.
- A cópia `site/public/documents/NotaTecnicaAngicosRN.pdf` foi removida. O build foi refeito e não contém PDFs. O arquivo original em `identidadeVisual/angicos/NotaTecnicaAngicosRN.pdf` foi preservado como referência interna, sem alteração.
- O nome da praça foi confirmado como **Praça Pública José da Penha** e substitui “Praça do Centro da cidade” na programação, na página inicial, nas informações e no FAQ. Não inventar endereço ou outras orientações de acesso.
- O texto “Demais instituições” no rodapé foi alterado para **Parceria**, incluindo a descrição acessível da lista. Marcas, dimensões e hierarquia visual foram preservadas.
- TypeScript, build e os seis testes de conteúdo/rotas passaram. A atualização precisa do novo deploy na Vercel para retirar o PDF do domínio publicado. Não houve deploy pelo agente nesta etapa.


## 21. Limite interno de 200 cadastros — 11/12/2026

O pedido de ampliar para 200 vagas confirmadas foi cancelado antes de qualquer alteração. A orientação final é manter **100 vagas confirmadas e fila de espera**, com **limite interno de 200 cadastros no total**, sem anunciar esse limite na página. Esta regra substitui a ausência de limite adicional mencionada na seção 13.

- Migração local: `site/supabase/migrations/20261211213036_angicos_registration_total_limit.sql`, aplicada no projeto `juzidoloikzdpqsclvfx` com versão remota `20261211213151`. Não reaplicar manualmente.
- `angicos_register` verifica o total sob o bloqueio exclusivo existente e recusa novas inscrições com `ANGICOS_CLOSED` ao atingir 200. A verificação ocorre depois da idempotência e da duplicidade. Não há promoção de inscritos na espera ou alteração de protocolos, posições, dados pessoais ou e-mails.
- `angicos_registration_availability` mantém `capacity: 100` e não retorna o limite interno. `open` e `waitlistOpen` ficam falsos ao atingir 200 no total. O formulário mostra apenas “Inscrições encerradas.”. O tratamento local da corrida durante o preenchimento precisa do próximo deploy do frontend; o bloqueio no banco já está ativo.
- TypeScript, 18 testes e build passaram. Teste remoto com rollback validou 199/200/201 cadastros, idempotência após encerramento e proteção contra leitura direta como `anon`. A consulta após o rollback confirmou **100 confirmados e 1 na espera**, sem dados fictícios e sem e-mails enviados.
- Advisors de segurança mantiveram os mesmos avisos anteriores de RLS sem políticas e execução pública das RPCs privilegiadas; nenhum aviso adicional foi introduzido.


## 22. Domínio principal do MEC e diagnóstico do relay — 12/12/2026

O usuário confirmou usar **`https://seminarioeducacaopopular.mec.gov.br/` como endereço principal**, incluindo os links dos e-mails. `site/content/pages.ts`, o HTML gerado e a navegação React definem URLs canônicas por página nesse domínio. `PUBLIC_ORIGIN` foi atualizado somente na configuração local de e-mail e no exemplo compartilhável. O remetente continua sendo `eventossecadi@mec.gov.br`. `site/.nvmrc` fixa a linha Node 24; executar `nvm use` dentro de `site`.

- O usuário apresentou um erro de Node 20 ao importar `.ts`, seguido de `TimeoutError` no transporte Python sob Node 24 e bloqueio por `sending`. O diagnóstico atual resolve o DNS de `relaysistemas.mec.gov.br` como `200.130.2.107`, mas a conexão TCP na porta 25 expira, antes do protocolo SMTP. Verificar rede/VPN/firewall/autorização de origem com a equipe responsável; trocar o domínio público não resolve esse acesso.
- O novo domínio resolve no DNS e aceita conexão HTTPS, com certificado validado. Um teste HTTP HEAD a partir deste ambiente retornou **403 Forbidden**; não declarar o site publicamente acessível nem a causa do bloqueio sem nova verificação.
- O transporte passou a distinguir falhas comprovadamente anteriores ao envio e recusas explícitas (`not_accepted`) de resultados desconhecidos (`sending`). Somente os primeiros permitem nova tentativa sem resolução manual. Uma falha de encerramento após o SMTP confirmar aceitação preserva o aceite. As mensagens de erro do CLI agora dispensam stack trace.
- `npm run registrations:mec:journal -- --status` consulta as tentativas bloqueadas sem enviar. A resolução documentada no README exige confirmar nos logs do relay se houve aceitação; não marcar como aceito ou liberar nova tentativa com base apenas no timeout antigo.
- O diário registra o `Message-ID` antes de novas tentativas. A única tentativa antiga bloqueada teve seu `Message-ID` original em `seminario-angicos.vercel.app`, informado pelo próprio usuário, acrescentado ao diário antes da troca de `PUBLIC_ORIGIN`, mantendo `state: sending`. Seu identificador continua correto no diagnóstico, mesmo com o domínio novo. O histórico não foi apagado e o registro não foi liberado para reenvio.
- TypeScript, build e **21 testes** passaram, incluindo recusa versus timeout, recuperação sem envio duplicado e preservação do identificador ao mudar o domínio. Nenhum e-mail foi enviado, nenhuma inscrição foi alterada e nenhum commit, push ou deploy foi realizado pelo agente nesta etapa.
- Ajuste posterior do `--watch`: ao reiniciar, mantém resultados desconhecidos retidos, avisa uma vez por protocolo e consulta os demais pendentes excluindo os retidos antes do limite de 100. `--once` mantém o erro diante de um registro desconhecido. A checagem de conexão/NOOP ocorre antes do primeiro novo envio do lote; se falhar, o watch aguarda 30 segundos sem criar novas marcas `sending`. Um timeout durante o envio em si continua encerrando a execução e retendo aquela tentativa. **23 testes passaram** após esse ajuste; o relay ainda apresentou timeout no teste sem envio. Nenhum processo de envio foi iniciado pelo agente.


## 23. Programação do flyer final v5 — 13/12/2026

O usuário repassou o pedido de Carol Diniz para conferir a programação e atualizar os locais de chegada/credenciamento, almoço, coffee break e jantar nos três dias. Fonte lida: `/mnt/c/Users/anton/Downloads/FlyerAngicosFinalv5Impressao.pdf` (página 2, conferência visual; o PDF contém imagens sem texto extraível).

- Credenciamento: Auditório do Memorial Paulo Freire, 17/12, das 8h às 10h. Corrigido em `site/content/program.json`, na página Informações e no FAQ.
- Almoços e jantares dos três dias: Centro de Convivência e Restaurante Universitário.
- Coffee breaks da tarde: Centro de Convivência. Coffee breaks da manhã de 18 e 19/12 e as três sessões de GTs: Locais dos GTs da UFERSA, incluindo os auditórios e salas já descritos no FAQ.
- Incluída a exibição do documentário **A Secadi Voltou!**, 18/12, das 17h às 18h, no Centro de Convivência, com identificador `dia-18-9`. O flyer apresenta o documentário no mesmo horário e local do coffee break. Os identificadores das demais atividades foram preservados. Total atual: 24 atividades.
- A versão publicada consultada no endereço Vercel ainda apresentava os locais antigos e não continha o documentário. Alterações locais prontas para publicação, sem commit, push ou deploy nesta etapa. As mudanças anteriores de domínio e e-mail que já estavam na pasta foram preservadas.
- TypeScript, os 23 testes e build passaram. Os testes de conteúdo foram atualizados para os locais e a atividade do novo flyer.


## 24. Retirada do documento e nomes na programação — 15/12/2026

O usuário repassou a orientação de Carol Diniz: o documento orientador será enviado por e-mail, sem publicação no site, e os nomes devem voltar diretamente às atividades da programação, sem página de fotos. Fonte efetivamente lida: `/mnt/c/Users/anton/Downloads/Programação Angicos.docx.pdf`, páginas 3 a 5. O link Google Docs informado não pôde ser lido pela ferramenta; o PDF fornecido contém os nomes e foi usado como fonte.

- Removidos menu, rota, componente e cartão inicial de Documento orientador. O build não gera `documento-orientador.html`; os endereços antigos recebem 404. Não publicar o documento ou iniciar envio de e-mails por essa alteração.
- Atualizados os nomes das quatro mesas, composição da abertura, coordenação do filme e participação no encerramento. Marcas “ok”, confirmações operacionais e tarefas internas foram omitidas. Representações da mesa 1 sem nome definido não foram preenchidas por suposição; indicações expressas de “a confirmar” de Fátima Bezerra e Miguel Pinheiro Neto foram preservadas. Comitê e coordenações dos GTs não foram alterados por esta solicitação.
- Lista textual de participantes e responsáveis aparece na atividade, na impressão e na busca. A página de participantes/fotos continua desativada. A lista derivada de participantes reconhece os prefixos de coordenação/participação e não cria uma pessoa fictícia para “1 representante por GT”.
- Mantidos os ajustes anteriores de locais e horários. Em 14/12, o usuário determinou manter o título da atividade de abertura como **Abertura: “Por um Plano de Desenvolvimento da Educação Popular para a Política Educacional (PDEPoP 2027–2030)”**, alterando somente esse título, sem substituir referências nas outras páginas. Também uniu o documentário ao coffee break de 18/12, 17h às 18h, com o título **Coffee break e exibição do documentário: “A SECADI voltou”**. Não recriar o item separado `dia-18-9`: há 23 atividades.
- TypeScript, 23 testes e build passaram. Conferência no navegador validou nomes, busca por participante, impressão, celular e remoção das rotas do documento. Nenhum commit, push, deploy ou envio de e-mails nesta etapa.


## 25. Ementas recebidas dos GTs — 15/12/2026

O usuário forneceu no chat as ementas dos GTs 2, 3, 4, 5, 6, 7, 11 e 12. Os oito textos foram transcritos integralmente em 18 parágrafos no campo `syllabus` de `site/content/groups.json`, preservando a redação enviada. A repetição do GT 2 na mensagem foi consolidada em uma única ementa.

- A página Grupos de Trabalho oferece “Ler ementa” em cada grupo com texto, usando `<details>` e `<summary>` nativos, com identificação do GT para leitores de tela. Os GTs 1, 8, 9 e 10 não receberam ementa; não inventar textos nem recuperar automaticamente materiais antigos.
- Títulos ajustados ao envio: GT 3, **Hip-Hop e Educação Popular**; GT 7, **Educação Popular e Educação Inclusiva**; GT 12, **Educação Popular e Racismo Religioso**. Numeração dos 12 GTs preservada. A busca continua usando somente número/título. Coordenações e locais continuam fora da lista pública dos GTs. Esta orientação substitui a apresentação sem expansão histórica para os oito grupos com ementas.
- TypeScript, os 23 testes e build passaram. A conferência no navegador verificou 12 grupos, oito ementas completas com 18 parágrafos, ausência de duplicação, expansão por teclado/clique, busca pelo título e leitura no celular sem rolagem horizontal.
- Nenhum commit, push, deploy, mudança no banco ou envio de e-mails nesta etapa. Alterações locais prontas para publicação.


## 26. Complemento das ementas — 16/12/2026

O usuário repassou os textos enviados por Carol Diniz em 15/12, às 22h29, para os GTs 12, 10 e 8. As ementas dos GTs 8 e 10 foram incluídas integralmente no campo `syllabus` de `site/content/groups.json`, em dois parágrafos cada. O texto do GT 12 foi comparado integralmente e é idêntico ao já cadastrado; não foi duplicado ou alterado.

- Títulos conforme o envio: GT 8, **Educação Popular e Direitos Humanos**; GT 10, **Educação Popular e Territórios Quilombolas**. A repetição dos rótulos “Ementas Ementa” no início do GT 8 não integra o corpo da ementa.
- Total atual: dez GTs com ementa e 22 parágrafos. Faltam somente os textos dos GTs 1 e 9. Isso atualiza a relação de pendências da seção 25.
- A apresentação usa a expansão “Ler ementa” já existente. Numeração dos GTs e dados de inscrições preservados. Os seis testes de conteúdo/rotas e o build passaram. Nenhum commit, push ou deploy nesta etapa; alterações locais prontas para publicação.


## 27. Ementas dos 12 GTs e correções da agenda — 16/12/2026

- Recebidos no chat os textos dos GTs 1 e 9, de Carol Diniz às 9h51. Ambos foram incluídos integralmente em `site/content/groups.json`, em três parágrafos cada. O título do GT 1 agora inclui **nos territórios**. Total atual: todos os 12 GTs com ementa, em 28 parágrafos; não há mais ementas pendentes. Isso atualiza as pendências das seções 25 e 26.
- A atividade `dia-17-1`, 17/12, 8h às 10h, passa a **Café da manhã de boas vindas e credenciamento dos participantes**, conforme o texto enviado às 11h36. O local continua Auditório do Memorial Paulo Freire. A alteração foi limitada ao item da programação.
- Retirada **Rita Potyguara (Rita Gomes do Nascimento) - CNE** da mesa de 18/12, conforme solicitado.
- Atualizado somente o encerramento (`dia-19-7`): **Zara Figueiredo - Secretária da Secadi**, **1 representante por GT**, **Cleber Vieira - Secadi/MEC**, **Juliana Rocha - FAPERN**.
- Os seis testes de conteúdo/rotas e o build passaram. Nenhum commit, push ou deploy nesta etapa; alterações locais prontas para publicação.


## 28. Filiações e retirada de nomes da abertura — 16/12/2026

O usuário solicitou retirar o ministro e Fátima da programação, corrigir a filiação de Juliana e informar os demais nomes sem filiação para que a organização forneça o texto.

- Removidos Leonardo Barchini e Fátima Bezerra da composição de abertura. Juliana Rocha agora aparece como **UFERSA/Memorial Paulo Freire** tanto na coordenação do filme quanto no encerramento, substituindo a filiação FAPERN anteriormente indicada no encerramento.
- Conferidos os 24 nomes distintos restantes na programação. Seis ocorrências ainda não têm filiação no próprio item: Cacique Babau e Fabiana Rodrigues de Sousa (17/12, 10h às 12h); Fernanda dos Santos Paulo e mediação de Erin Fernandes (18/12, 18h às 19h30); mediação de Zara Figueiredo (19/12, 8h30 às 10h); mediação de Lorrana Nascimento (19/12, 14h às 16h). Zara já está identificada como Secadi nos demais itens. Não foram atribuídas filiações por suposição. “1 representante por GT” é uma indicação coletiva, excluída da contagem de nomes.
- Correção mais recente de local do documentário: `dia-18-6`, 18/12, 17h às 18h, **Exibição do documentário: “A SECADI voltou”**, no **Auditório Central da UFERSA**. Não restaurar coffee break nesse título nem os locais anteriores.
- Os seis testes de conteúdo/rotas e o build passaram. Alterações locais, sem commit, push ou deploy nesta etapa.


## 29. Cruzar filiações já existentes antes de apontar pendências — 16/12/2026

O usuário corrigiu a conferência: se um nome se repete no site e já possui filiação em outro item, reutilizar essa informação nas ocorrências sem filiação, em vez de pedir novamente. Conferir programação e comitê antes de relatar pendências.

- Zara Figueiredo foi padronizada em todas as ocorrências da programação como **Secretária da SECADI/MEC**, incluindo a mediação da mesa 3 e o encerramento.
- Reaproveitadas as informações já existentes no comitê: **Fernanda dos Santos Paulo - UFRGS**, **Mediação: Erin Fernandes - Assessor de Gabinete da SECADI/MEC** e **Mediação: Lorrana Nascimento - SECADI/MEC**. Os nomes abreviados de Erin e Lorrana na agenda correspondem aos nomes completos do comitê do mesmo evento; a grafia da agenda foi preservada.
- Após o cruzamento, faltam filiações apenas para **Cacique Babau (Rosivaldo Ferreira da Silva)** e **Maria Angélica Paixão Frazão**, ambos na Mesa 1 de 17/12, 10h às 12h. Fabiana já está como **Anped**, Jislaine Maciel como **MST** e Juliana Rocha como **UFERSA/Memorial Paulo Freire**. A lista de seis pendências da seção 28 foi superada.
- Local mais recente solicitado para `dia-18-6` (**A SECADI voltou**): **Auditório Central da UFERSA**. O filme **Lendo o Mundo** (`dia-17-4`) permanece no **Ginásio Poliesportivo da UFERSA** após a mudança anterior; o novo pedido referente à imagem do documentário alterou somente o documentário.
- Os seis testes de conteúdo/rotas e o build passaram. Alterações locais, sem commit, push ou deploy nesta etapa.


## 30. QR code do grupo e últimas filiações — 16/12/2026

O usuário informou as filiações restantes e pediu colocar na página inicial o QR code do grupo oficial, conforme mensagem de Carol Diniz às 19h59.

- Mesa 1: **Cacique Babau (Rosivaldo Ferreira da Silva) - Liderança indígena do povo Tupinambá de Olivença**; **Mediação: Maria Angélica Paixão Frazão - Secadi/MEC**. Com essas informações, todas as entradas nominais da programação têm filiação. A indicação coletiva de um representante por GT é preservada sem inventar uma pessoa. Não continuar relatando Babau ou Maria como pendentes.
- Link fornecido: `https://chat.whatsapp.com/DGK108Ts15l47EEshjRnir?s=qt&p=a&iam=2`. A página inicial apresenta o QR code clicável sob a abertura, com o título **Angicos — Informes** e a identificação **Grupo oficial no WhatsApp**. Não foi reproduzido o anúncio longo.
- A configuração fica em `event.whatsappGroup`, em `site/content/event.ts`. SVG estático local em `site/public/images/angicos/whatsapp-informes.svg`, gerado deterministicamente com margem branca e correção de erros, validado com decodificação independente. O QR code e o link clicável contêm exatamente o endereço informado.
- TypeScript, 23 testes e build passaram. Verificação no navegador confirmou decodificação do SVG efetivamente servido, foco pelo teclado, dimensões em computador/celular e as filiações. Não houve navegação para o grupo, envio de mensagens, commit, push ou deploy. Alterações locais prontas para publicação.


## 31. Inscrições ocultadas e formulário retirado do site — 16/12/2026

O usuário pediu ocultar e desativar a parte das inscrições. Retirados o item do menu, o botão da abertura, o cartão de vagas/fila de espera e a pergunta do FAQ que direcionava ao formulário. O botão principal da abertura passa a levar à programação.

- A rota `/inscricoes`, sua variante HTML e o acesso portátil por `?pagina=inscricoes` foram desativados; o build não gera `inscricoes.html` nem inclui o formulário ou chamadas às RPCs de inscrição no JavaScript publicado.
- Código do formulário e da integração preservado para eventual retomada. Nenhuma alteração nas RPCs ou nos registros do Supabase; o bloqueio desta etapa se aplica ao acesso pelo site atualizado.
- TypeScript, os 23 testes e build passaram, incluindo a verificação das rotas desativadas. Alteração local pronta para publicação, sem commit, push, deploy ou envio de e-mails.


## 32. Filiação de Hugo Carmo Silva — 17/12/2026

Conforme a mensagem repassada pelo usuário, a filiação de **Hugo Carmo Silva** na Mesa temática 2, em 18/12, foi alterada de **UBES** para **UFF**. A programação passa a mostrar **Hugo Carmo Silva - UFF**. Não foram encontradas outras ocorrências do nome ou de UBES nos conteúdos e componentes do site.

- Testes de conteúdo/rotas e build passaram. Alteração local pronta para publicação, sem commit, push ou deploy.


## 33. Café e credenciamento das 9h às 10h — 17/12/2026

O usuário esclareceu que o horário correto do café é **9h às 10h**. Atualizado o início da atividade `dia-17-1` (Café da manhã de boas vindas e credenciamento dos participantes), preservando o encerramento às 10h. As referências ao mesmo credenciamento na página inicial e em Informações foram sincronizadas para 9h às 10h. Esta orientação substitui a interpretação anterior de início às 8h.

- Os seis testes de conteúdo/rotas e o build passaram. Alteração local pronta para publicação, sem commit, push ou deploy.


## 34. Pastas do Google Drive por dia na programação — 17/12/2026

O usuário forneceu os links das três subpastas e pediu publicar cada um no respectivo dia da programação. Cada dia em `site/content/program.json` agora contém `driveFolderUrl`, com a URL exata fornecida: dia 17, pasta `1XNIhOzskqRk6IXOtsZeWFO2sVBZi6sPr`; dia 18, `193WHqL-DfA9o81wSrXXv42GVBFdHvkSY`; dia 19, `1749u-l8KaE3BPLXUG1Q2GYrs0dBRWYGv`. Todas preservam `?usp=drive_link`.

- O link “Pasta do dia … no Google Drive” aparece logo após o título do dia, tanto nas abas quanto nos resultados da busca e na impressão. Abre em nova aba, com identificação acessível. O conteúdo das pastas não foi presumido nem suas permissões alteradas.
- TypeScript, os seis testes de conteúdo/rotas e build passaram. Alteração local pronta para publicação, sem commit, push ou deploy.


## 35. Mesa de 19/12 e identificação das fotos — 18/12/2026

Conforme a mensagem de Carol Diniz repassada pelo usuário, na Mesa temática 3 de 19/12 (`dia-19-1`, 8h30 às 10h), Ivoneide Bezerra foi substituída por **Danilo Streck - Coordenador da Cátedra UNESCO de Educação para Cidadania Global e Justiça Socioambiental**. Incluído também **Cacique Babau (Rosivaldo Ferreira da Silva) - Liderança indígena do povo Tupinambá de Olivença**, reaproveitando a filiação já existente na programação. Allan Souza e a mediação de Zara Figueiredo permanecem nessa mesa.

- Os links dos três dias agora mostram **Fotos do dia 17**, **Fotos do dia 18** e **Fotos do dia 19**, nas abas, nos resultados da busca e na impressão. As URLs das pastas permanecem as fornecidas pelo usuário.
- TypeScript, os seis testes de conteúdo/rotas e build passaram. Alteração local pronta para publicação, sem commit, push ou deploy.


## 36. Documentário no Ginásio Poliesportivo da UFERSA — 18/12/2026

O usuário pediu alterar o local do documentário **A SECADI voltou** (`dia-18-6`) para **Ginásio Poliesportivo da UFERSA**, substituindo Auditório Central da UFERSA. O horário segue 18/12, das 17h às 18h. Esta é a orientação atual para o local do documentário e substitui as indicações anteriores.

- Atualizados o conteúdo da programação e a expectativa do teste existente. Os seis testes de conteúdo/rotas e build passaram. Alteração local pronta para publicação, sem commit, push ou deploy.


## 37. Joana Maria na mesa das 14h e encerramento no ginásio — 19/12/2026

Conforme as mensagens de Carol Diniz repassadas pelo usuário, **Marlene Souza Silva - Fóruns EJA** foi substituída por **Joana Maria - educadora, liderança quilombola e filha de Nêgo Bispo** na Mesa temática 4 (`dia-19-5`, 19/12, das 14h às 16h).

- A cerimônia de encerramento (`dia-19-7`, 19/12, das 17h30 às 19h) passa da praça do centro da cidade para **Ginásio Poliesportivo da UFERSA**. A página Informações foi sincronizada e deixou de associar o encerramento à praça. Participantes e horário do encerramento preservados.
- TypeScript, os seis testes de conteúdo/rotas e build passaram. Alterações locais prontas para publicação, sem commit, push ou deploy.
