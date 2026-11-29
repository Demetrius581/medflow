# MedFlow — Sistema de Gestão de Clínicas Médicas e Consultórios

Plataforma web full-stack para gestão integrada de clínicas médicas, desenvolvida com **React 19**, **TanStack Start / Router**, **TanStack Query**, **Zustand**, **Tailwind CSS v4**, **shadcn/ui** e banco de dados **PostgreSQL** com autenticação completa.

## Integrantes da Equipe

| Integrante | Tela Principal | Entidade de Exibição / CRUD | Responsabilidades |
| --- | --- | --- | --- |
| **Demetrius de Moura** | `/dashboard` — Dashboard Geral & Pacientes | **Pacientes** (CRUD completo) e **Médicos / Especialistas** (Exibição) | Fluxo de autenticação (`/auth`, `/reset-password`, logout), métricas do painel geral, CRUD completo de pacientes com busca/filtro e modelagem da entidade de médicos. |
| **James Emanoel** | `/agenda` — Agenda Clínica & Salas | **Consultas / Agendamentos** (CRUD completo) e **Salas / Consultórios** (Exibição) | CRUD completo de consultas com filtro por status, exibição detalhada de salas/equipamentos e estado global com Zustand (tema, unidade ativa e notificações). |
| **Thawana Dantas** | `/recursos` — Painel de Recursos & Convênios | **Convênios / Planos de Saúde** (Exibição) | Painel consolidado de médicos e convênios ANS, design system em Tailwind v4 + shadcn/ui, modo claro/escuro e slides da apresentação (`/apresentacao`) prontos para PDF. |

## Requisitos Atendidos

- **Autenticação completa**: Login, cadastro de conta, logout seguro e fluxo funcional de "Esqueci minha senha" (`/auth` e `/reset-password`).
- **CRUD Completo — Pacientes (`/dashboard`)**: criação, listagem com busca por nome/CPF/telefone e filtro por convênio, edição de dados e exclusão com diálogo de confirmação.
- **CRUD Completo — Consultas (`/agenda`)**: agendamento vinculando paciente, médico e sala; listagem com filtro por status (`Agendada`, `Confirmada`, `Concluída`, `Cancelada`); edição e exclusão com confirmação.
- **Exibição das demais entidades**:
  - **Médicos / Especialistas** (`doctors`): CRM, especialidade, unidade, e-mail, telefone e status.
  - **Salas / Consultórios** (`rooms`): andar, unidade, capacidade, lista de equipamentos e status operacional.
  - **Convênios / Planos de Saúde** (`health_plans`): código ANS, cobertura, carência e telefone de central.
- **TanStack Query (`@tanstack/react-query`)**: busca de dados com `ensureQueryData` + `useSuspenseQuery`, cache por chave e mutações com invalidação automática.
- **Gerenciamento de Estado Global (`zustand`)**: store persistida em `src/store/clinic-store.ts` guardando preferência de tema (`light` / `dark`), unidade ativa da clínica (`Todas as Unidades`, `Unidade Centro`, `Unidade Jardins`) e central de notificações ativas.
- **Pré-cadastro no banco de dados**: 4 registros iniciais em cada uma das 5 tabelas (`health_plans`, `doctors`, `rooms`, `patients`, `appointments`).
- **Slides da Apresentação (`/apresentacao`)**: apresentação 16:9 navegável por teclado/toque, modo tela cheia, visão em grade e botão **Imprimir / Salvar PDF** (um slide por página).

## Estrutura de Rotas e Telas

- `/`: Página institucional do MedFlow com atalhos para apresentação e painel.
- `/auth`: Login, cadastro e recuperação de senha.
- `/dashboard`: Tela do Demetrius com métricas e CRUD de Pacientes.
- `/agenda`: Tela do James com CRUD de Consultas e exibição de Salas.
- `/recursos`: Tela da Thawana com Convênios ANS e Corpo Clínico.
- `/apresentacao`: 7 slides oficiais da apresentação acadêmica com exportação para PDF.

## Instruções de Execução Local

```sh
# Instalar dependências
bun install # ou npm install

# Iniciar servidor de desenvolvimento
bun run dev # ou npm run dev

# Rodar testes automatizados
bun run test
```
