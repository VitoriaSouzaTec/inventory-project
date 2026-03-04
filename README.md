# Inventory Control System

Sistema de controle de estoque de insumos para produção industrial.

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Back-end | Quarkus 3.8 (Java 17) |
| Front-end | React 18 + Redux Toolkit |
| Banco de dados | PostgreSQL 15 |
| Container | Docker + Docker Compose |
| Testes back | JUnit 5 + Mockito |
| Testes E2E | Cypress 13 |

## Pré-requisitos

- Docker + Docker Compose
- **OU** localmente: Java 17+, Maven 3.9+, Node 20+, PostgreSQL rodando

---

## 🚀 Rodando com Docker (recomendado)

```bash
# Clone / entre na pasta do projeto
cd inventory-project

# Sobe tudo (banco, backend, frontend)
docker compose up --build

# Acesse:
#   Frontend → http://localhost:3000
#   API      → http://localhost:8080/api/products
```

---

## 💻 Rodando localmente (sem Docker)

### 1. Banco de dados

```bash
# Crie o banco no PostgreSQL
psql -U postgres -c "CREATE DATABASE inventory;"
psql -U postgres -d inventory -f docker/init.sql
```

### 2. Back-end

```bash
cd backend

# Dev mode com hot reload
./mvnw quarkus:dev

# A API estará em http://localhost:8080
```

### 3. Front-end

```bash
cd frontend
npm install
npm start

# App estará em http://localhost:3000
```

---

## Testes

### Back-end (unitários)

```bash
cd backend
./mvnw test
```

### Front-end (Cypress E2E)

```bash
cd frontend
npm install

# Com interface gráfica
npm run cypress:open

# Headless
npm run cypress:run
```

---

## Endpoints da API

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | /api/products | Lista produtos |
| POST | /api/products | Cria produto |
| PUT | /api/products/{id} | Atualiza produto |
| DELETE | /api/products/{id} | Remove produto |
| PUT | /api/products/{id}/raw-materials | Atualiza insumos do produto |
| GET | /api/raw-materials | Lista matérias-primas |
| POST | /api/raw-materials | Cria matéria-prima |
| PUT | /api/raw-materials/{id} | Atualiza matéria-prima |
| DELETE | /api/raw-materials/{id} | Remove matéria-prima |
| GET | /api/production/simulate | Simulação de produção |

---

## Algoritmo de Simulação

1. Busca todos os produtos ordenados por **valor decrescente**
2. Cria um mapa de estoque disponível (cópia mutável)
3. Para cada produto, calcula quantas unidades o insumo **mais restritivo** permite produzir: `floor(estoque / quantidade_necessária)`
4. Consome o estoque e registra o resultado
5. Produtos de maior valor têm prioridade no consumo de insumos compartilhados

## Estrutura do projeto

```
inventory-project/
├── docker-compose.yml
├── docker/
│   └── init.sql              ← Schema + dados de exemplo
├── backend/
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/inventory/
│       │   ├── domain/entity/     ← Product, RawMaterial, ProductRawMaterial
│       │   ├── domain/repository/ ← Panache repositories
│       │   ├── service/           ← Business logic
│       │   ├── resource/          ← REST endpoints
│       │   └── dto/               ← Data Transfer Objects
│       └── test/                  ← JUnit + Mockito tests
└── frontend/
    └── src/
        ├── app/store.js           ← Redux store
        ├── features/
        │   ├── products/          ← CRUD + modal com insumos inline
        │   ├── rawMaterials/      ← CRUD de matérias-primas
        │   └── production/        ← Tela de simulação
        └── shared/api.js          ← Axios instance
```
