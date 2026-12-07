# API UBS

API REST para uma Unidade de Beneficiamento de Sementes. Ela cadastra as unidades que recebem as ordens, identifica as cultivares beneficiadas e acompanha cada ordem do planejamento até o encerramento.

## Como rodar

Requisitos para o ambiente local.

- Node.js 22.13+ na linha 22 ou Node.js 24.11+, com npm.
- Docker com Compose para subir o PostgreSQL. Com um PostgreSQL já disponível, crie um banco vazio acessível ao usuário configurado no `.env` e pule o comando do Docker.

Na raiz do projeto, crie o `.env`. No PowerShell, use `Copy-Item .env.example .env`. No Bash, use `cp .env.example .env`.

Se o PowerShell bloquear os arquivos `.ps1` do Node.js, execute os comandos abaixo com `npm.cmd` e `npx.cmd` no lugar de `npm` e `npx`.

```bash
npm ci
docker compose up -d --wait
npm run db:migrate
npx ts-node src/seed.ts
npm run build
npm start
```

O Compose disponibiliza o PostgreSQL em `127.0.0.1:5432` com volume persistente. Se a porta estiver ocupada, altere `DB_PORT` no `.env` antes de subir o banco. O comando `npm run db:migrate` cria e atualiza o esquema a partir das migrations versionadas. O seed cadastra duas unidades, duas cultivares e três ordens fictícias na primeira execução em um banco vazio. Ele pode ser repetido e preserva os registros com os mesmos códigos.

Com a API em execução, abra o [Swagger da API](http://127.0.0.1:3000/api). O documento [OpenAPI em JSON](http://127.0.0.1:3000/api-json) pode ser importado em um cliente HTTP. O comando `npm run start:dev` executa diretamente os arquivos TypeScript. Para desligar o banco local preservando os dados, use `docker compose down`.

| Variável | Valor de exemplo | Finalidade |
| --- | --- | --- |
| `PORT` | `3000` | Porta HTTP da API |
| `DB_HOST` | `localhost` | Endereço do PostgreSQL |
| `DB_PORT` | `5432` | Porta do PostgreSQL acessível pela API |
| `DB_USUARIO` | `ubs` | Usuário do PostgreSQL |
| `DB_SENHA` | `ubs_local` | Senha local do PostgreSQL |
| `DB_NOME` | `ubs` | Nome do banco |

## Módulos e rotas

### Unidades

Mantém o cadastro dos locais de beneficiamento. Cada unidade tem código único no módulo, nome, município, UF brasileira e capacidade cadastrada em quilogramas inteiros. A remoção é permitida enquanto a unidade estiver livre de vínculos com ordens.

| Método | Rota | Operação |
| --- | --- | --- |
| GET | `/unidades` | Listar unidades |
| GET | `/unidades/:id` | Consultar uma unidade |
| POST | `/unidades` | Cadastrar uma unidade |
| PATCH | `/unidades/:id` | Atualizar os campos informados |
| DELETE | `/unidades/:id` | Excluir uma unidade sem ordens vinculadas |

### Cultivares

Identifica as variedades que podem ser usadas nas ordens. Cada cultivar tem código único no módulo, nome e espécie. A remoção é permitida enquanto a cultivar estiver livre de vínculos com ordens.

| Método | Rota | Operação |
| --- | --- | --- |
| GET | `/cultivares` | Listar cultivares |
| GET | `/cultivares/:id` | Consultar uma cultivar |
| POST | `/cultivares` | Cadastrar uma cultivar |
| PATCH | `/cultivares/:id` | Atualizar os campos informados |
| DELETE | `/cultivares/:id` | Excluir uma cultivar sem ordens vinculadas |

### Ordens de Produção

Registra a unidade responsável, a cultivar, a quantidade prevista em quilogramas inteiros e as datas de criação e atualização. Cada ordem tem código único no módulo e começa como `PLANEJADA`. Os vínculos e a quantidade podem ser editados durante o planejamento. O código identifica a ordem durante todo o ciclo. Ordens canceladas e concluídas ficam disponíveis para consulta.

| Método | Rota | Operação |
| --- | --- | --- |
| GET | `/ordens-producao` | Listar ordens, com filtro opcional `?status=PLANEJADA` |
| GET | `/ordens-producao/:id` | Consultar uma ordem |
| POST | `/ordens-producao` | Abrir uma ordem vinculada a uma unidade e a uma cultivar existentes |
| PATCH | `/ordens-producao/:id` | Editar o planejamento de uma ordem planejada |
| PATCH | `/ordens-producao/:id/status` | Alterar a situação da ordem |

| Situação atual | Próximas situações permitidas |
| --- | --- |
| `PLANEJADA` | `EM_BENEFICIAMENTO` ou `CANCELADA` |
| `EM_BENEFICIAMENTO` | `CONCLUIDA` ou `CANCELADA` |
| `CONCLUIDA` | Estado final |
| `CANCELADA` | Estado final |

Repetir o status atual retorna a ordem com sucesso. As duas operações de atualização de ordem consultam e gravam o registro em uma transação com bloqueio de linha. Assim, cada atualização concorrente verifica o estado deixado pela anterior.

## Validação e respostas HTTP

Os códigos são normalizados para maiúsculas e aceitam de 2 a 30 caracteres, com letras sem acento, números e hífens, começando por letra ou número. Os campos numéricos do corpo usam números JSON inteiros positivos. Os valores dos status são os definidos na tabela acima.

| Código | Quando ocorre |
| --- | --- |
| `200` | Consulta ou atualização bem-sucedida |
| `201` | Cadastro concluído |
| `204` | Exclusão concluída |
| `400` | Identificador ou campo inválido, campo extra ou PATCH sem campos |
| `404` | Registro indicado na URL ausente |
| `409` | Código duplicado, cadastro em uso ou operação incompatível com o status |
| `422` | Unidade ou cultivar indicada no corpo da ordem ausente |

## Arquitetura e modelo de dados

Os módulos `unidades`, `cultivares` e `ordens-producao` são registrados em `src/app.module.ts`. O NestJS injeta os serviços nos controllers e os repositórios TypeORM nos serviços.

- **Controllers** recebem parâmetros e corpos HTTP e encaminham as operações para os serviços.
- **DTOs** definem quais dados cada operação recebe e aplicam as regras de formato.
- **Serviços** coordenam operações, consultas e transações.
- **Entidades** mapeiam as tabelas. A classe `OrdemProducao` também concentra as regras de edição do planejamento e transição de status.
- **Banco** concentra a conexão, as migrations e a tradução dos conflitos de integridade para respostas HTTP. O banco garante unicidade dos códigos, valores positivos de capacidade e quantidade, e integridade dos vínculos.

Uma unidade pode estar associada a várias ordens. Uma cultivar também pode estar associada a várias ordens. Cada ordem referencia exatamente um cadastro de cada tipo, pelas colunas `unidade_id` e `cultivar_id`.

## Roteiro de demonstração

1. No Swagger, execute `GET /unidades` e `GET /cultivares`. Anote um ID de cada lista.
2. Execute `POST /ordens-producao` com o corpo abaixo, usando os IDs consultados. Anote o `id` devolvido.
3. Envie `{"quantidadePrevistaKg": 5500}` em `PATCH /ordens-producao/:id`.
4. Envie `{"status": "EM_BENEFICIAMENTO"}` e depois `{"status": "CONCLUIDA"}` em `PATCH /ordens-producao/:id/status`.
5. Consulte `GET /ordens-producao?status=CONCLUIDA` para conferir o resultado. Tente remover a unidade vinculada para observar a resposta `409`.

```json
{
  "codigo": "OP-APRESENTACAO",
  "unidadeId": 1,
  "cultivarId": 1,
  "quantidadePrevistaKg": 5000
}
```
