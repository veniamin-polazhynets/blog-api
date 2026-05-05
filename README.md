# Blog API (SQL Practice)
A simple backend API built for practicing SQL and backend fundamentals. The project is based on a blogging concept.

## Purpose
This project was built to practice:
- writing raw SQL queries
- building layered backend architecture
- working with PostgreSQL without ORM

## Tech Stack
- Node.js
- TypeScript
- Express
- PostgreSQL (raw SQL)
- JWT
- Zod
- Jest & Supertest

## Features
- Full CRUD for articles (create, read, update, delete)
- User authentication (JWT)
- Protected routes with authorization
- User profile management
- Pagination with limit/offset and metadata for articles
- Filtering, search, and sorting for articles
- Input validation with Zod
- Centralized error handling
- Integration testing

## API Endpoints
> Endpoints marked as "auth required" need JWT token in Authorization header.
### Auth
POST /auth/register

POST /auth/login

### Articles
GET /articles

GET /articles/:id

POST /articles (auth required)

PATCH /articles/:id (auth required)

DELETE /articles/:id (auth required)

### Users
GET /users/:id

GET /users/:id/articles

GET /users/me (auth required)

PATCH /users/me (auth required)

DELETE /users/me (auth required)

## Installation
```bash
git clone https://github.com/veniamin-polazhynets/blog-api.git
cd blog-api
yarn install
```

## Databases Setup
Make sure you have PostgreSQL installed.

Then create databases manually:
```sql
CREATE DATABASE your_database_name; 
CREATE DATABASE your_test_database_name;
```

Once done, update the `db:init` and `db:init:test` scripts in package.json if needed:
```bash
psql -U your_username -d your_database_name -f src/db/schema.sql
psql -U your_username -d your_test_database_name -f src/db/schema.sql
```

Now you can run the script to create tables:
```bash
yarn db:init
yarn db:init:test
```

## Environment Variables
Create .env and .env.test files in project root.

.env:
```bash
NODE_ENV=development

DB_USER=your-postgresql-username
DB_HOST=localhost
DB_NAME=your-postgresql-database-name
DB_PASSWORD=your-postgresql-password
DB_PORT=5432

JWT_SECRET=your-jwt-secret-key

PORT=3000
```

.env.test:
```bash
NODE_ENV=test

DB_USER=your-postgresql-username
DB_HOST=localhost
DB_NAME=your-postgresql-test-database-name
DB_PASSWORD=your-postgresql-password
DB_PORT=5432

JWT_SECRET=your-test-jwt-secret-key

PORT=3001
```

## Roadmap
- [x] Articles CRUD
    - [x] Create article
    - [x] Get user articles
    - [x] Update article
    - [x] Delete article
- [x] User CRUD
    - [x] Create user (auth flow)
    - [x] Get current user profile
    - [x] Update current user profile
    - [x] Delete current user profile
- [x] Centralized error handling middleware
- [x] Data validation with Zod
- [x] Integration tests with Jest & Supertest
