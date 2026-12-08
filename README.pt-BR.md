<p align="center">
  <img src="docs/assets/emblem.svg" alt="Emblema do Sinete: um lacre com uma rosa dos ventos" width="96" height="96">
</p>

<h1 align="center">Sinete</h1>

<p align="center">
  A comunidade brasileira de letterboxing: esconda caixas, siga pistas e colecione carimbos feitos à mão pelas trilhas do país.
</p>

<p align="center">
  <a href="README.md">English</a> · <strong>Português</strong> · <a href="README.es.md">Español</a>
</p>

<p align="center">
  <a href="https://github.com/Takesh0s/sinete/actions/workflows/ci.yml"><img src="https://github.com/Takesh0s/sinete/actions/workflows/ci.yml/badge.svg?branch=main" alt="Status do CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-a3312a" alt="Licença: AGPL-3.0"></a>
  <img src="https://img.shields.io/badge/Next.js-16-1f2a36?logo=nextdotjs" alt="Next.js 16">
  <img src="https://img.shields.io/badge/TypeScript-strict-2f5d3a?logo=typescript&logoColor=white" alt="TypeScript strict">
  <img src="https://img.shields.io/badge/PostgreSQL-16-1f2a36?logo=postgresql&logoColor=white" alt="PostgreSQL 16">
</p>

![Página inicial do Sinete no desktop](docs/assets/screenshots/home.png)

## Sobre

**Letterboxing** é uma caça ao tesouro ao ar livre que surgiu na Inglaterra na década de 1850. Alguém esconde uma caixa à prova d'água com um livro de registro e um carimbo de borracha esculpido à mão em um parque ou trilha e publica uma pista feita de marcos, passos e rumos de bússola. Quem encontra a caixa carimba o livro dela com o próprio carimbo de assinatura e leva a impressão do carimbo da caixa no seu livro pessoal.

O **Sinete** quer ser a primeira plataforma feita para a comunidade brasileira de letterboxing. Ele é aberto a todas as pessoas e nasceu num clube de Desbravadores, onde o letterboxing tem especialidade própria, por isso a privacidade e a segurança dos membros mais jovens fazem parte do projeto desde o início.

> **Status:** protótipo web em desenvolvimento ativo. A experiência principal está completa e funciona com banco de dados real; as funções de comunidade, os guias e o painel dos clubes estão previstos para as próximas versões.

## Funcionalidades

| Área                | O que faz                                                                                                                                                                   |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Conta**           | Cadastro com nome de trilha, login e logout.                                                                                                                                |
| **Explorar**        | Busca por cidade, parque ou nome; filtros por tipo de caixa, dificuldade, atributos, tipo de trilha, situação e distância; ordenação; mapa ilustrado.                       |
| **Página da caixa** | Pista passo a passo, dica com spoiler, download para uso offline e impressão, livro de registro, progresso da série e lista "Quero achar".                                  |
| **Sinetar**         | Registro de achado ou tentativa, estado da caixa, avaliação privada e mensagem para todos ou só para o dono, além de outras caixas da mesma série.                          |
| **Plantar**         | Assistente em quatro etapas com rascunho, construtor de pista (marco, passos, rumo e texto livre), carimbo, atributos e visibilidade. Caixas publicadas podem ser editadas. |
| **Meu livro**       | Carimbos coletados em páginas de livro, tentativas, caixas plantadas, lista de desejos, carimbo de assinatura e livro público ou particular.                                |
| **Em todo o site**  | Layout responsivo para desktop e celular, modos claro e escuro, marcação semântica e navegação completa pelo teclado.                                                       |

<table>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/explore.png" alt="Página Explorar com filtros e mapa"></td>
    <td width="50%"><img src="docs/assets/screenshots/plant-dark.png" alt="Assistente de plantio no modo escuro"></td>
  </tr>
  <tr>
    <td><img src="docs/assets/screenshots/logbook.png" alt="Livro de registro com carimbos coletados"></td>
    <td><img src="docs/assets/screenshots/mobile.png" alt="Página da caixa, Explorar e Sinetar no celular"></td>
  </tr>
</table>

## Privacidade desde a concepção

No letterboxing, a pista é o jogo, e pessoas de todas as idades participam. Estas regras são aplicadas no servidor e cobertas por testes:

- O esconderijo exato de uma caixa **nunca é solicitado nem armazenado**, apenas uma posição arredondada para cerca de 1 km.
- Caixas mistério, bônus e carona nunca expõem local, distância nem marcador no mapa, nem mesmo pela busca.
- A pista de uma caixa bônus só aparece para quem encontrou a caixa-mãe.
- As avaliações são privadas: a API retorna apenas médias. O e-mail nunca sai do servidor.
- Toda leitura e escrita segue as mesmas regras de visibilidade, e o livro de registro começa particular.

Contas de menores de 18 anos vão exigir a confirmação de um responsável antes de o site abrir ao público (veja o [roadmap](#roadmap)).

Saiba mais na [visão geral da arquitetura](docs/ARCHITECTURE.md#privacy-model) e na [ADR 0003](docs/adr/0003-store-only-approximate-locations.md) (em inglês).

## Tecnologias

| Camada         | Tecnologia                                                                                                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework      | [Next.js 16](https://nextjs.org) (App Router), [React 19](https://react.dev)                                                                                                    |
| Linguagem      | [TypeScript](https://www.typescriptlang.org) em modo estrito                                                                                                                    |
| Banco de dados | [PostgreSQL 16](https://www.postgresql.org) com [Drizzle ORM](https://orm.drizzle.team) e migrações versionadas                                                                 |
| Validação      | [Zod](https://zod.dev)                                                                                                                                                          |
| Autenticação   | Sessões no servidor em cookies HttpOnly e senhas com [Argon2id](https://github.com/napi-rs/node-rs)                                                                             |
| Estilos        | CSS escrito à mão sobre os tokens de design do Figma                                                                                                                            |
| Qualidade      | [Vitest](https://vitest.dev), [ESLint](https://eslint.org), [Prettier](https://prettier.io), [commitlint](https://commitlint.js.org), [Husky](https://typicode.github.io/husky) |
| CI             | GitHub Actions, CodeQL e Dependabot                                                                                                                                             |

Os motivos de cada escolha estão registrados nas [Architecture Decision Records](docs/adr/README.md) (em inglês).

## Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org) 26, como no [`.nvmrc`](.nvmrc) (22.22 ou mais novo também funciona)
- [Docker](https://www.docker.com) ou qualquer instância de PostgreSQL 16

### Execução local

```bash
git clone https://github.com/Takesh0s/sinete.git
cd sinete

docker compose up -d     # inicia o PostgreSQL
cp .env.example .env     # cria o arquivo de variáveis de ambiente
npm install              # instala as dependências e os hooks do Git
npm run db:setup         # aplica as migrações e carrega os dados de demonstração
npm run dev              # inicia o servidor de desenvolvimento
```

Acesse <http://localhost:3000> e entre com a conta de demonstração **`sabia@sinete.dev`** / **`trilha do cerrado`**.

Para ver o layout mobile, use o modo de dispositivo do navegador em 412 × 917 (Android) ou 440 × 956 (iOS).

### Variáveis de ambiente

| Variável            | Descrição                                                |
| ------------------- | -------------------------------------------------------- |
| `DATABASE_URL`      | String de conexão do PostgreSQL usado pela aplicação     |
| `TEST_DATABASE_URL` | Banco usado pelos testes. **É apagado a cada execução.** |
| `APP_URL`           | URL pública do site, usada em links absolutos            |

## Scripts

| Comando                                   | Descrição                                                       |
| ----------------------------------------- | --------------------------------------------------------------- |
| `npm run dev`                             | Inicia o servidor de desenvolvimento                            |
| `npm run build` / `npm start`             | Gera e executa a versão de produção                             |
| `npm test`                                | Executa os testes                                               |
| `npm run lint` / `npm run lint:fix`       | Verifica (e corrige) problemas de lint                          |
| `npm run format` / `npm run format:check` | Formata (ou verifica) o código com o Prettier                   |
| `npm run typecheck`                       | Verifica os tipos do projeto                                    |
| `npm run db:generate`                     | Cria uma migração depois de alterar `src/db/schema.ts`          |
| `npm run db:migrate`                      | Aplica as migrações pendentes                                   |
| `npm run db:seed`                         | **Apaga todos os dados** e carrega a comunidade de demonstração |
| `npm run db:setup`                        | Executa `db:migrate` e `db:seed`                                |

## Estrutura do projeto

```
src/
  app/          Rotas, layouts e a API REST (/api/v1)
  components/   Componentes do design system
  db/           Schema, execução das migrações e dados de demonstração
  lib/          Autenticação, validação, vocabulário do domínio e utilitários
  server/       Regras de negócio (serviços)
  styles/       Tokens de design, estilos base, de componentes e de páginas
  proxy.ts      Content Security Policy de todas as páginas
tests/          Testes unitários e de serviços
docs/           Arquitetura, registros de decisão e capturas de tela
```

A [visão geral da arquitetura](docs/ARCHITECTURE.md) detalha as camadas, o modelo de dados e o ciclo de uma requisição.

## API

Todas as rotas ficam sob `/api/v1` e retornam `{ "data": … }` em caso de sucesso ou `{ "error": { "code", "message", "fields?" } }` em caso de erro.

| Método e rota                          | Autenticação | Descrição                                                       |
| -------------------------------------- | ------------ | --------------------------------------------------------------- |
| `POST /auth/register`                  | —            | Cria a conta e inicia a sessão                                  |
| `POST /auth/login`                     | —            | Inicia a sessão (8 tentativas erradas bloqueiam por 15 minutos) |
| `POST /auth/logout`                    | —            | Encerra a sessão atual                                          |
| `GET /me`                              | opcional     | Usuário atual, ou `null`                                        |
| `PATCH /me`                            | obrigatória  | Atualiza o carimbo de assinatura e a visibilidade do livro      |
| `GET /me/logbook`                      | obrigatória  | Livro de registro completo do usuário                           |
| `GET /boxes`                           | opcional     | Lista caixas com os mesmos filtros da página Explorar           |
| `POST /boxes`                          | obrigatória  | Cria uma caixa, como rascunho ou publicada                      |
| `GET /boxes/:slug`                     | opcional     | Detalhes de uma caixa                                           |
| `PUT /boxes/:slug`                     | dono         | Atualiza uma caixa                                              |
| `POST /boxes/:slug/logs`               | obrigatória  | Registra um achado ou uma tentativa                             |
| `PUT` / `DELETE /boxes/:slug/wishlist` | obrigatória  | Adiciona ou remove da lista de desejos                          |
| `GET /stats`                           | —            | Estatísticas da comunidade                                      |

`GET /api/health` verifica a conexão com o banco para monitoramento.

## Deploy

1. Provisione um banco PostgreSQL (por exemplo, Neon, Supabase ou Railway).
2. Configure `DATABASE_URL`, `APP_URL` e `CLIENT_IP_HEADER` na plataforma de hospedagem (por exemplo, Vercel, onde o cabeçalho é `x-real-ip`). No Supabase, use a connection string do pooler, configure `DATABASE_CA_CERT` com o certificado de **Database settings › SSL configuration** e desligue a **Data API**: o Sinete fala direto com o PostgreSQL e toda tabela tem row level security sem políticas. Deixe `SIGNUPS_OPEN` sem valor, o que mantém o cadastro público fechado, até que as contas de menores de 18 anos exijam a confirmação de um responsável.
3. Execute `npm run db:migrate` apontando para o banco de produção.
4. Publique usando `npm run build` como comando de build.

> [!WARNING]
> Nunca execute `npm run db:seed` em produção: o comando apaga todos os dados existentes. O script se recusa a rodar num banco que não seja local, a menos que você passe `--force`, e nesse caso também exige `SEED_DEMO_PASSWORD` (15 caracteres ou mais), para que a senha pública de demonstração nunca funcione num site publicado.

## Roadmap

- [ ] Contas de menores de 18 anos confirmadas por um responsável
- [ ] Exportar e excluir minha conta; política de privacidade
- [ ] Denunciar e moderar conteúdo
- [ ] Comunidade: encontros, fórum, trocas por correio, acompanhamento de caronas e mensagens privadas
- [ ] Aprenda: guias e glossário
- [ ] Clubes: painel do conselheiro para acompanhar as especialidades de letterboxing
- [ ] Envio da foto da impressão do carimbo
- [ ] Recuperação de senha e confirmação de e-mail
- [ ] Mapa interativo (OpenStreetMap) mantendo as posições aproximadas
- [ ] Limite de tentativas compartilhado entre instâncias (Redis)
- [ ] Aplicativo móvel usando a mesma API

O trabalho planejado é acompanhado nas [issues](https://github.com/Takesh0s/sinete/issues), as sprints no [quadro do projeto](https://github.com/users/Takesh0s/projects/4) e as versões nos [milestones](https://github.com/Takesh0s/sinete/milestones).

## Como contribuir

Contribuições são bem-vindas. O projeto segue Git Flow, Conventional Commits e pull requests revisados; leia o [guia de contribuição](CONTRIBUTING.md) (em inglês) antes de abrir um e siga o [código de conduta](CODE_OF_CONDUCT.md). Vulnerabilidades devem ser relatadas de forma privada, conforme a [política de segurança](SECURITY.md).

## Licença

O Sinete é software livre, licenciado sob a [GNU Affero General Public License v3.0](LICENSE). Você pode usar, estudar, modificar e compartilhar o código; se disponibilizar uma versão modificada como serviço público, precisa publicar o código-fonte sob a mesma licença.

© 2026 [Luiz Phillipe de Souza Santos](https://github.com/Takesh0s)
