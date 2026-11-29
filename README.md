# Conecta Edu

Plataforma web colaborativa desenvolvida para conectar estudantes que desejam oferecer ou receber ajuda em disciplinas.

## Tecnologias utilizadas

### Backend
- Java 21
- Spring Boot
- Maven
- Spring Data JPA
- MySQL Connector

### Frontend
- React
- Vite
- JavaScript
- CSS

### Banco de dados e infraestrutura
- MySQL 8.4
- Docker
- Docker Compose

## Estrutura do projeto

```text
conectaedu/
├── backend/
│   ├── src/
│   └── Dockerfile
├── banco/
│   ├── init.sql
│   └── ca.pem
├── frontend-web/
│   ├── src/
│   ├── package.json
│   └── Dockerfile
├── .env.example
├── compose.yaml
└── README.md
```

## Como executar o projeto

### Pré-requisitos

- Docker Desktop instalado.
- Docker Compose disponível.
- Git (opcional, para clonar o repositório).

### 1. Clonar o repositório

```bash
git clone https://github.com/davicorreia233749/conectaedu.git
cd conectaedu
```

### 2. Configurar as variáveis de ambiente

Crie o arquivo `.env` a partir do modelo:

```powershell
Copy-Item .env.example .env
```

Edite o arquivo `.env` e defina suas próprias senhas.

### 3. Baixar as imagens Docker

```bash
docker compose pull
```

### 4. Iniciar a aplicação

```bash
docker compose up -d
```

### 5. Verificar os containers

```bash
docker compose ps
```

### 6. Acessar o sistema

- Frontend: http://localhost:5173
- Backend: http://localhost:8080
- Endpoint de consulta de usuários: http://localhost:8080/api/usuarios

## Docker Hub

As imagens utilizadas pelo projeto estão publicadas no Docker Hub:

- Backend: https://hub.docker.com/r/davicorreia/conectaedu-backend
- Frontend: https://hub.docker.com/r/davicorreia/conectaedu-frontend

## Banco de dados

O projeto utiliza MySQL 8.4.

O script `banco/init.sql` é utilizado na inicialização do banco de dados por meio do Docker Compose.

A inicialização automática do script ocorre quando o volume do banco é criado pela primeira vez. Volumes já existentes preservam seus dados.

## Comandos úteis

Visualizar os containers:

```bash
docker compose ps
```

Visualizar os logs:

```bash
docker compose logs -f
```

Parar os serviços:

```bash
docker compose down
```

Reiniciar os serviços:

```bash
docker compose restart
```

## Repositório

GitHub: https://github.com/davicorreia233749/conectaedu

---

Projeto Conecta Edu.
