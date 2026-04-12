# API-EXPRESS

This is a template for building a simple REST API with Express and Postgres.

## Database

Postgres in a Docker container :

```sh
docker run -d \
  --name api-express \         
  -e POSTGRES_USER=api-express \
  -e POSTGRES_PASSWORD=api-express \
  -e POSTGRES_DB=api-express \
  -p 5432:5432 \
  postgres:16
```

Execute SQL commands into the container :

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

## Users

GET /users :

```http
http http://localhost:3000/users
HTTP/1.1 200 OK
Connection: keep-alive
Content-Length: 387
Content-Type: application/json; charset=utf-8
Date: Sun, 12 Apr 2026 17:30:38 GMT
ETag: W/"183-TxkiDLjK5EGl4Vn52TOousIevxs"
Keep-Alive: timeout=5
X-Powered-By: Express

[
    {
        "email": "anas@example.com",
        "id": 1,
        "name": "Anas",
        "password": "hashed_password_1",
        "registered_at": "2026-04-12T15:18:12.934Z"
    },
    {
        "email": "mouhammed@example.com",
        "id": 2,
        "name": "Mouhammed",
        "password": "hashed_password_2",
        "registered_at": "2026-04-12T15:18:12.934Z"
    },
    {
        "email": "nassim@example.com",
        "id": 3,
        "name": "Nassim",
        "password": "hashed_password_3",
        "registered_at": "2026-04-12T15:18:12.934Z"
    }
]
```