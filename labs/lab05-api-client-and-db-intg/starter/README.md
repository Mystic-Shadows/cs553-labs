# Lab 5 Starter

## How to Run

```bash
npm install
docker compose up -d
npm run api
npm run client
```

Open:

```text
http://localhost:5173
```

Postgres is exposed on:

```text
postgres://postgres:postgres@localhost:5433/lab05
```

## Routes and Client Connection

| Method | Route | Description | Query Enabled | Relation to Client
|---|---|---|---
| GET | `/api/items` | Returns all items | Yes, can query on Department | 
| POST | `/api/items` | Makes a new item | No | 
| GET | `/api/items/:id` | Return one item by ID |Yes, can query on Department | 
| PUT | `/api/items/:id` | Replace one item | No | 
| PATCH | `/api/items/:id` | Partially update one item | No | 
| DELETE | `/api/items/:id` | Delete one item | No | 

### Route Return Codes/Values

`GET /api/items/:id`
- Test

`PUT /api/items/:id`

`PATCH /api/items/:id`

`DELETE /api/items/:id`

## Graduate Extension

Added the Department column to the database and enabled filtering on it. See prior section for more.

## Reflection Answers

### 1. What changed when the API moved from in-memory data to Postgres?

TODO

### 2. When should you use `PUT` instead of `PATCH`?

TODO

### 3. What kinds of validation belong in the API even if the browser client also validates input?

TODO

### 4. How does the browser client help you test the API differently than `curl` alone?

TODO

### 5. If you added an extension, what did you add and why?

TODO
