# HemoBridge — Contexto do projeto para assistentes de IA

> **Para a IA que está lendo isto:** este arquivo resume tudo o que você precisa saber para ajudar no projeto HemoBridge (TCC de Análise e Desenvolvimento de Sistemas da Universidade Tuiuti do Paraná, 2026). Ele foi gerado a partir de uma análise completa do repositório em 02/12/2026 (último commit `69fceb1`, merge do PR #9). Quando houver dúvida, **o código é a fonte da verdade**, depois `docs/requisitos.md` e `docs/der.md`.

- **Repositório:** https://github.com/Jhonatan-Andrade/Hemobridge (branch `main`)
- **Título do TCC:** *HemoBridge: plataforma web para agendamento de doações de sangue em hemocentros*
- **Equipe:** Braz Magri Junior, Gean Skora de Paiva, Jhonatan de Andrade Quiterio e Thaiza dos Santos
- **Idioma:** todo o projeto (código, commits, docs, UI) é em **português do Brasil**. Responda e escreva código nesse padrão.

---

## 1. O que o sistema faz (em uma frase)

O paciente escolhe um hemocentro, vê os horários com vagas e **agenda a doação**; o médico registra o atendimento (triagem, aferições, coleta, exames); o Admin do hemocentro ativa a conta do doador; e o **histórico de doações é compartilhado** com os outros hemocentros onde o paciente vier a doar, com consentimento LGPD e auditoria.

```
Paciente agenda → Médico registra a doação → Admin do hemocentro ativa a conta → histórico compartilhado
```

### ⚠️ Mudança de escopo (importante)

A **proposta original** (nome antigo *HemoLink*) falava em direcionar doações por tipo sanguíneo, níveis de estoque, filtros por geolocalização/mapa, teleconsulta, exames, comunidade e dashboards de indicadores. Em **25/10/2026** o escopo foi refeito para **agendamento de doação** (commit `refactor/novo-escopo-agendamento`, PR #5). Por isso:

- Ainda existem frames antigos no Figma e migrations antigas (`necessidade_estoque`, `medico_crm_conferido`, `agenda_consultas_exames`) que **não refletem o modelo atual**.
- Ficaram **fora do escopo**: mapa/geolocalização, estoque físico e lotes de bolsas, teleconsulta, envio de exames, perfil de hospital, notificações, relatórios e dashboards.
- "Necessidade" hoje é só um **nível qualitativo por tipo sanguíneo** (`URGENTE`, `NECESSARIO`, `ESTAVEL` ou "não informado"), sem quantidades.
- Não proponha reintroduzir itens fora do escopo sem que a equipe peça.

---

## 2. Perfis e papéis

| Perfil (`Perfil`) | Papel (`PapelEquipe`) | O que faz |
| --- | --- | --- |
| `PACIENTE` | — | Cadastra-se (conta nasce `PENDENTE`), agenda, cancela e reagenda, vê o painel (status, tipo sanguíneo, histórico, próxima data permitida) e pode pedir exclusão dos dados. |
| `EQUIPE` | `MEDICO` | Vê a agenda do dia, registra atendimento (triagem confidencial, aferições, aptidão, coleta, tipo sanguíneo), lança exames da amostra uma única vez, consulta histórico do paciente e atendimentos do hemocentro. |
| `EQUIPE` | `ADMIN_HEMOCENTRO` | Cria horários e vagas (avulso ou lote semanal), define necessidades por tipo, cadastra/desativa médicos, ativa contas de pacientes, consulta atendimentos. **Não vê triagem nem exames.** |
| `ADMIN_PLATAFORMA` | — | Cadastra e desativa hemocentros e cria o Admin inicial de cada um. |

Todo membro da equipe é vinculado a **um único hemocentro**; o hemocentro sempre vem do vínculo da conta, nunca de parâmetro da requisição.

---

## 3. Stack e versões

| Camada | Tecnologias |
| --- | --- |
| Frontend | React 19, Vite 8, TypeScript 6, React Router 7, Tailwind CSS 4, React Compiler (babel). **Sem** biblioteca de componentes, ícones ou gráficos — tudo em `src/components/ui`, seguindo o Figma. |
| Backend | NestJS 12, Prisma 7 (adapter `@prisma/adapter-pg`), JWT (`@nestjs/jwt`), Argon2id (`@node-rs/argon2`), `class-validator`, `@nestjs/throttler`, Nodemailer. Projeto em **ESM** (`"type": "module"`, imports com `.js`). |
| Banco | PostgreSQL 17 (imagem `postgis/postgis:17-3.5`, mas as extensões PostGIS são removidas no init — não há uso de geolocalização). |
| E-mail (dev) | Mailpit (SMTP 1025, interface em http://localhost:8025). |
| Testes | Vitest 4 (unitários + e2e com Supertest em banco descartável). |
| Lint/format | Backend: oxlint (`--type-aware`) + Prettier (`singleQuote`, `trailingComma: all`, com ponto e vírgula). Frontend: ESLint 10 (estilo sem ponto e vírgula, aspas simples). |
| Requisito | Node 20+ e Docker. |

---

## 4. Estrutura do repositório

```
Hemobridge/
├── backend/                 # API NestJS
│   ├── prisma/              # schema.prisma, migrations/, seed.ts
│   ├── src/
│   │   ├── auth/            # login, cadastro, JWT, guard global, primeiro acesso, recuperação de senha
│   │   ├── pacientes/       # painel, ativação, histórico compartilhado, exclusão LGPD
│   │   ├── hemocentros/     # consulta pública, gestão (admin plataforma), necessidades
│   │   ├── horarios/        # horários e vagas (avulso e lote)
│   │   ├── agendamentos/    # agendar, cancelar, reagendar, regra de intervalo (regra-doacao.ts)
│   │   ├── doacoes/         # agenda do médico, atendimentos, registro da doação, exames
│   │   ├── equipe/          # médicos do hemocentro
│   │   ├── contas/          # senha provisória, conflitos de e-mail/CPF
│   │   ├── auditoria/       # log de auditoria
│   │   ├── email/           # SMTP + modelos (assets/email/*.html)
│   │   ├── lgpd/            # textos do termo de consentimento e do termo de responsabilidade
│   │   ├── common/          # CPF, CNPJ, UF, senha, datas, paginação, limites de requisição
│   │   ├── prisma/          # PrismaService
│   │   └── generated/       # cliente Prisma gerado (no .gitignore)
│   ├── test/fluxo.e2e-spec.ts
│   └── docs/                # install.md (guia detalhado) e rotas.html
├── frontend/src/
│   ├── api/                 # client.ts (fetch + token) e types.ts (espelho do backend)
│   ├── services/            # auth, hemocentros, paciente, equipe, admin
│   ├── components/          # ui/ (Button, Field, Card, LevelBadge…), layout/, DataTable, NeedsTable
│   ├── features/            # home, auth, paciente, medico, hemocentro, admin
│   └── lib/                 # formato, validacao, useAsync
├── database/                # docker-compose avulso (legado; use o do backend)
├── docs/                    # requisitos.md, der.md, PDFs parcial e final do TCC, como-iniciar.html
├── email/                   # prévias dos e-mails
└── assets/                  # logos e fontes
```

---

## 5. Modelo de dados (resumo)

Fonte da verdade: `backend/prisma/schema.prisma` + CHECKs e índices parciais nas migrations. DER completo em `docs/der.md`.

| Entidade | Pontos-chave |
| --- | --- |
| `usuario` | e-mail e CPF únicos (CPF vira nulo após exclusão), `senha_hash` Argon2id, `perfil`, `status` (`ATIVO`/`INATIVO`/`ENCERRADO`), `senha_provisoria`, `versao_sessao` (invalida tokens antigos). |
| `paciente` | `data_nascimento`, `sexo` (pode ser nulo em contas antigas), `situacao` (`PENDENTE`/`ATIVA`), `tipo_sanguineo_id` gravado **só na ativação**. |
| `equipe_hemocentro` | vínculo usuário ↔ hemocentro com `papel`. |
| `hemocentro` | nome, CNPJ único, endereço, cidade, UF, CEP, `ativo`. |
| `horario` | `data`, `hora_inicio`, `hora_fim`, `vagas_total` (1–500), `ativo`; único por (hemocentro, data, hora_inicio). |
| `agendamento` | status `AGENDADO`/`CANCELADO`/`CONCLUIDO`/`AUSENTE`; índice único parcial (paciente, horário) onde `AGENDADO`. |
| `doacao` | 1 por agendamento; compareceu, doou, tipo, aferições, volume, nº da bolsa (único por hemocentro), reações, `aptidao`, `apto_a_partir_de`. |
| `triagem_clinica` | confidencial; só o médico do hemocentro que atendeu lê. |
| `exame_doacao` | lançado uma única vez (PK = `doacao_id`); anticorpos e sorologias (HIV, hepatites B/C, sífilis, Chagas, HTLV, malária). |
| `necessidade` | nível por (hemocentro, tipo sanguíneo), com `atualizado_por`. |
| `tipo_sanguineo` | 8 tipos fixos (seed). |
| `consentimento_lgpd` | versão do termo, finalidade, IP, `revogado_em`. |
| `auditoria` | ação, entidade, hemocentro, data. |

---

## 6. Regras de negócio que NÃO podem ser quebradas

Os comentários no código citam esses códigos (`RFxx`, `RNxx`, `RNFxx`). Mantenha as referências ao alterar algo.

- **Vagas e concorrência (RF09, RNF06):** agendar roda em transação com `SELECT … FOR UPDATE` na linha do `paciente` e do `horario` (`agendamentos.service.ts`). Vagas ocupadas = agendamentos não cancelados (`AGENDADO`, `CONCLUIDO`, `AUSENTE`) — quem já foi atendido continua ocupando a vaga. Só cancelar libera. Não dá para reduzir vagas abaixo dos agendamentos existentes.
- **Bloqueios de agendamento:** horário passado, lotado, inativo ou duplicado; hemocentro desativado.
- **Intervalo entre doações (RN20, `regra-doacao.ts`):** homens 60 dias e até 4 em 12 meses; mulheres 90 dias e até 3. Contam doações efetivas **e** agendamentos ativos, nos dois sentidos da data. Sexo nulo → regra mais restritiva (feminina).
- **Inaptidão (RN21):** inapto definitivo nunca mais agenda; inapto temporário só a partir da data indicada; registrar inaptidão cancela agendamentos futuros que caem nela. Quem doou é considerado apto.
- **Senha (RN06):** 8–128 caracteres, com maiúscula, minúscula e número. CPF validado por dígitos verificadores.
- **Login (RN07):** 5 tentativas erradas seguidas bloqueiam a conta por 15 min. Além disso há limite por IP (100 req/min geral; login, cadastro e redefinição 10/min; recuperação de senha 5 a cada 15 min).
- **Recuperação de senha (RN14):** resposta sempre igual, exista ou não a conta.
- **Contas criadas por terceiros (RN15):** senha provisória válida por 72 h (a do administrador inicial criado pelo seed não expira); no primeiro acesso é obrigatório trocar a senha e aceitar o termo de responsabilidade e sigilo. Enquanto isso, o guard bloqueia tudo exceto rotas `@PermitePrimeiroAcesso()`.
- **Histórico compartilhado (RF12, RNF04, RNF05):** a equipe só vê o histórico de pacientes que **têm ou tiveram agendamento no seu hemocentro** (sem busca livre). Vão para outros hemocentros: data, resultado, tipo, aferições, volume, reações e aptidão. **Triagem, exames e número da bolsa ficam só no hemocentro de origem.** Toda leitura de histórico de outro hemocentro e de dados clínicos gera auditoria (`VER_HISTORICO_COMPARTILHADO`, `VER_DADOS_CLINICOS` etc.). Um hemocentro nunca edita registro de outro; doação registrada não é editada.
- **Exame alterado (RF20):** o paciente vê apenas o aviso de que o hemocentro vai contatá-lo de forma reservada.
- **Exclusão LGPD (RF16):** confirmada com senha; anonimiza nome, CPF, e-mail, telefone e nascimento, encerra a conta, cancela agendamentos ativos e revoga o consentimento. Registros clínicos ficam sem identificação direta (art. 16 da LGPD).
- **Minimização:** o cadastro não coleta peso nem endereço do paciente.

---

## 7. Segurança e autenticação

- `AuthGuard` **global**: toda rota exige `Authorization: Bearer <jwt>`, exceto as marcadas com `@Publico()`.
- Restrições por decorators: `@Perfis('PACIENTE' | 'EQUIPE' | 'ADMIN_PLATAFORMA')` e `@Papeis('MEDICO' | 'ADMIN_HEMOCENTRO')`. Usuário injetado com `@UsuarioAtual()` ou `@MembroAtual()`.
- O usuário é **recarregado do banco a cada requisição**; token deixa de valer se a conta for desativada, o hemocentro desativado ou a `versao_sessao` mudar (logout/troca de senha).
- `ValidationPipe` global com `whitelist` e `forbidNonWhitelisted` → DTOs precisam declarar todos os campos.
- Todas as rotas ficam sob o prefixo `/api`. CORS por `FRONTEND_URL`/`CORS_ORIGENS`.
- Frontend guarda o token em `localStorage` (`hemobridge.token`) e trata 401 encerrando a sessão.

---

## 8. Rotas da API (prefixo `/api`)

| Módulo | Rotas | Acesso |
| --- | --- | --- |
| auth | `GET auth/termo-consentimento`, `POST auth/register`, `POST auth/login`, `POST auth/recuperar-senha`, `POST auth/redefinir-senha` | público |
| auth | `POST auth/logout`, `GET auth/me` | logado (inclui primeiro acesso) |
| auth | `GET auth/primeiro-acesso/termo`, `POST auth/primeiro-acesso` | EQUIPE, ADMIN_PLATAFORMA |
| hemocentros | `GET hemocentros`, `GET hemocentros/:id`, `GET hemocentros/:id/necessidades`, `GET hemocentros/:hemocentroId/horarios` | público |
| hemocentros | `PUT hemocentros/:id/necessidades` | ADMIN_HEMOCENTRO |
| hemocentros | `GET hemocentros/gestao`, `GET hemocentros/gestao/:id`, `POST hemocentros`, `PATCH hemocentros/:id`, `POST hemocentros/:id/admins`, `POST hemocentros/:id/admins/:usuarioId/reenviar-senha-provisoria` | ADMIN_PLATAFORMA |
| horarios | `GET horarios`, `POST horarios`, `POST horarios/lote`, `PATCH horarios/:id` | ADMIN_HEMOCENTRO |
| agendamentos | `POST agendamentos`, `GET agendamentos/meus`, `PATCH agendamentos/:id/cancelar`, `PATCH agendamentos/:id/reagendar` | PACIENTE |
| pacientes | `GET pacientes/me/painel`, `POST pacientes/me/exclusao` | PACIENTE |
| pacientes | `GET pacientes/pendentes-ativacao`, `PATCH pacientes/:id/ativar` | ADMIN_HEMOCENTRO |
| pacientes | `GET pacientes/:id/historico` | MEDICO, ADMIN_HEMOCENTRO |
| doacoes | `GET agenda` | MEDICO |
| doacoes | `GET atendimentos` | MEDICO, ADMIN_HEMOCENTRO |
| doacoes | `POST doacoes`, `GET doacoes/:id`, `POST doacoes/:id/exames` | MEDICO |
| equipe | `GET equipe`, `POST equipe`, `GET equipe/:id`, `PATCH equipe/:id`, `POST equipe/:id/reenviar-senha-provisoria` | ADMIN_HEMOCENTRO |

Detalhes de corpo e resposta: `backend/docs/rotas.html` e `backend/src/auth/request.http`.

---

## 9. Telas do frontend

| Rota | Quem acessa | Tela |
| --- | --- | --- |
| `/` | todos | Apresentação pública + tabela de compatibilidade sanguínea + hemocentros parceiros |
| `/entrar`, `/cadastro` | visitante | Login; cadastro com termo LGPD completo |
| `/recuperar-senha`, `/redefinir-senha?token=` | todos | Recuperação de senha |
| `/primeiro-acesso` | equipe e admins | Troca da senha provisória + termo de responsabilidade |
| `/doar`, `/doar/:id` | todos (agendar exige login de paciente) | Lista com busca por nome/cidade e necessidades; horários com "agendados/limite"; `?reagendar=<id>` troca o horário |
| `/painel` | paciente | Dados, status, tipo, intervalo e próxima data, agendamentos, histórico, exclusão |
| `/medico`, `/medico/doacoes/:id`, `/medico/atendimentos`, `/medico/pacientes/:id` | médico | Agenda, registro completo, atendimentos, histórico |
| `/hemocentro`, `/hemocentro/necessidades`, `/hemocentro/ativacoes`, `/hemocentro/equipe`, `/hemocentro/atendimentos`, `/hemocentro/pacientes/:id` | Admin do hemocentro | Horários, necessidades, ativações, equipe, atendimentos, histórico |
| `/admin`, `/admin/hemocentros/novo` | admin da plataforma | Hemocentros e Admin inicial |

Nada é mockado: todas as telas chamam a API. Toda tela tem estados de carregamento, vazio e erro. Responsivo: abaixo de `md` (768px) a navegação vira menu sobreposto; abaixo de `sm` (640px) tabelas viram listas. Tokens de design ficam em `tailwind.config.ts` com os nomes das variáveis do Figma.

---

## 10. Como rodar localmente

```bash
# 1) Backend (API em http://localhost:3333/api)
cd backend
cp .env.example .env     # AJUSTE antes de instalar (ver armadilhas abaixo)
docker compose up -d     # PostgreSQL (porta 5434 por padrão) + Mailpit (http://localhost:8025)
npm install              # o postinstall roda `prisma generate` e precisa de DATABASE_URL
npx prisma migrate deploy
npx prisma db seed       # 8 tipos sanguíneos + admin da plataforma (senha provisória)
npm run start:dev

# 2) Frontend (http://localhost:5173)
cd frontend
cp .env.example .env     # VITE_API_URL=http://localhost:3333/api  (ou /api, usando o proxy do Vite)
npm install
npm run dev
```

**Dados de demonstração:** com `SEED_DADOS_EXEMPLO=true` e `SEED_SENHA_EXEMPLO` no `.env` do backend, o seed cria 2 hemocentros (Curitiba = A, Londrina = B) com Admin e médico, horários das próximas semanas e um paciente que doou em A e tem agendamento em B. Contas: `admin.curitiba@`, `medico.curitiba@`, `admin.londrina@`, `medico.londrina@` e `paciente@hemobridge.local`, todas com a senha `SEED_SENHA_EXEMPLO`.

**Testes:**

```bash
cd backend
npm test                                           # unitários (Vitest)
npm run lint                                       # oxlint
E2E_DATABASE_URL=postgresql://… npm run test:e2e   # fluxo completo + disputa de vagas (use banco descartável!)

cd frontend
npm run build && npm run lint
```

Segundo o documento final do TCC, em 26/11/2026 (revisão `16bac51`) passaram 210 testes unitários em 22 arquivos e 11 testes HTTP integrados.

---

## 11. Armadilhas e pontos de atenção encontrados na análise

1. **`.env.example` do backend tem valores inconsistentes:** `POSTGRES_PORT=PORT` (literal) e `DATABASE_URL` com `POSTGRES_PORT` escrito por extenso, além de usuário/senha diferentes de `POSTGRES_USER`/`POSTGRES_PASSWORD`. A `DATABASE_URL` precisa ser `postgresql://<POSTGRES_USER>:<POSTGRES_PASSWORD>@localhost:<POSTGRES_PORT>/<POSTGRES_DB>` (ex.: porta `5434`). `ADMIN_CPF=000000000000` tem 12 dígitos e não é CPF válido — o seed exige CPF válido (ex.: `52998224725`).
2. **`npm install` falha sem `.env`:** o `postinstall` roda `prisma generate`, e o `prisma.config.ts` exige `DATABASE_URL`. Crie o `.env` antes.
3. **`npm ci` no backend falhou** com npm 10 / Node 22 ("Missing: typescript@5.9.3 from lock file"): o `package-lock.json` parece fora de sincronia com o `package.json`. `npm install` contorna; vale regenerar o lock e commitar.
4. **Prisma baixa binários** (`binaries.prisma.sh`) no `generate`; em rede restrita isso falha e todos os testes que importam o cliente gerado quebram.
5. **Docs desatualizados após os últimos commits (02/12):**
   - `docs/requisitos.md` diz que **não há compatibilidade entre tipos sanguíneos**, mas os commits `98146e8` e `758901b` adicionaram uma tabela de compatibilidade na Home e "para quais tipos você pode doar" na página do hemocentro (só informativo, não afeta regra nenhuma). Atualize a seção "Fora do escopo"/"Necessidades" ou registre como decisão.
   - `frontend/README.md` ainda cita a seção "Seus dados na doação" na Home, que foi removida no `758901b`.
6. **Dois docker-compose:** use o de `backend/` (Postgres na 5434 + Mailpit). O de `database/` é legado (Postgres puro na 5432, credenciais padrão).
7. Os arquivos `*/note.md` estão vazios.
8. Migrations antigas (`necessidade_estoque`, `medico_crm_conferido`, `agenda_consultas_exames`) são do escopo anterior; **não edite migrations já aplicadas** — crie uma nova com `npm run db:migrate`.

---

## 12. Convenções para contribuir

- **Commits:** Conventional Commits em português, com escopo: `feat(backend): …`, `fix(frontend): …`, `docs: …`, `chore(backend): …`, `style(frontend): …`, `refactor(…)`. Trabalho em branches `feat/…`, `fix/…`, `docs/…` com PR para `main`.
- **Nomes em português** no domínio (`agendamento`, `horario`, `vagasTotal`, `MembroDaEquipe`). Tabelas em `snake_case` via `@@map`.
- **Backend:** um módulo Nest por domínio (controller + service + `dto/` + `*.spec.ts` ao lado). Validação sempre no DTO. Erros com exceções do Nest (`ConflictException`, `NotFoundException`, `ForbiddenException`) e mensagens em português para o usuário final.
- **Frontend:** telas em `features/<area>/`, chamadas HTTP só via `services/` usando `api` de `api/client.ts`; tipos espelhados em `api/types.ts` (atualize ao mudar a API). Reaproveite `components/ui`.
- **Ao mudar regra de negócio:** atualize junto `docs/requisitos.md`, `docs/der.md` (se mexer no banco), os testes e as referências `RFxx/RNxx` nos comentários.
- **Segredos** só no `.env` (fora do Git).

---

## 13. Regras para a IA

1. **Nunca altere o documento final do TCC** (Word no OneDrive e `docs/2026-2_Final_HemoBridge_06.pdf`). Ele é somente leitura; sugira mudanças em texto para a equipe aplicar.
2. Não quebre as garantias de LGPD e sigilo da seção 6 (triagem e exames nunca saem do hemocentro de origem; o Admin do hemocentro não vê dados clínicos; toda leitura sensível é auditada).
3. Não remova o `FOR UPDATE` nem a transação do agendamento.
4. Não adicione bibliotecas de UI, ícones ou gráficos no frontend sem pedido explícito.
5. Não reintroduza funcionalidades fora do escopo (mapa, estoque, teleconsulta, dashboards) sem pedido explícito.
6. Na dúvida entre a proposta original e o código atual, **siga o código atual e o documento final**.

---

## 14. Documentos de referência

| Arquivo | Conteúdo |
| --- | --- |
| `docs/requisitos.md` | Perfis, RFs, RNFs, regras de negócio, LGPD, fora do escopo |
| `docs/der.md` | DER em Mermaid + regras no banco + índices |
| `backend/docs/install.md` | Instalação passo a passo, variáveis de ambiente, seed, Prisma Studio |
| `backend/docs/rotas.html` | Rotas da API (abrir no navegador) |
| `frontend/README.md` | Telas, estrutura e divergências em relação ao Figma |
| `docs/2026-2_Final_HemoBridge_06.pdf` | Documento final do TCC (casos de uso UC01–UC12, diagramas, plano de testes com 23 cenários) |
| `docs/como-iniciar.html` | Passo a passo visual para subir a aplicação |
