# API-EXPRESS

This is a template for building a simple REST API with Express and Postgres.

## Get started

```sh
npm run dev
```

## Documentation

There is a `Swagger` documentation for this API : `http://localhost:3000/docs`

## Database

`Postgres` in a `Docker` container :

```sh
docker run -d \
  --name api-express \         
  -e POSTGRES_USER=api-express \
  -e POSTGRES_PASSWORD=api-express \
  -e POSTGRES_DB=api-express \
  -p 5432:5432 \
  postgres:16
```

To execute `SQL` commands into the container :

```sh
docker exec -it api-express psql -U api-express -d api-express
```

Table `users` :

```sql
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(50),
  email         VARCHAR(255) NOT NULL UNIQUE,
  password      VARCHAR(255) NOT NULL,
  role_level    INTEGER DEFAULT 0,
  registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

Insert some data :

```sql
INSERT INTO users (name, email, password) VALUES
  ('Anas',      'anas@example.com',      'hashed_password_1'),
  ('Mouhammed', 'mouhammed@example.com', 'hashed_password_2'),
  ('Nassim',    'nassim@example.com',    'hashed_password_3');
```

## Database for tests

Instead of using mocks, we use real data, but on another database :

```sh
docker run -d \
  --name api-express-test \         
  -e POSTGRES_USER=api-express-test \
  -e POSTGRES_PASSWORD=api-express-test \
  -e POSTGRES_DB=api-express-test \
  -p 5433:5432 \
  postgres:16
```

To execute `SQL` commands into the container :

```sh
docker exec -it api-express-test psql -U api-express-test -d api-express-test
```