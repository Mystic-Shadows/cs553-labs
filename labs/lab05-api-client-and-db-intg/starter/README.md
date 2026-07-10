# Lab 5 README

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
postgres://postgres:postgres@localhost:5434/lab05
```

## Routes and Client Connection

| Method | Route | Description | Query Enabled | Use by Client
|---|---|---|---
| GET | `/health` | Returns server's running status | No | Not used
| GET | `/api/items` | Returns all items | Yes, can query on Department | Load items without ID filter
| POST | `/api/items` | Makes a new item | No | Make a new item
| GET | `/api/items/:id` | Return one item by ID |Yes, can query on Department |  Load item with ID filter
| PUT | `/api/items/:id` | Replace one item | No | When editing item, the entire item is changed
| PATCH | `/api/items/:id` | Partially update one item | No | When editing item, item is partially changed
| DELETE | `/api/items/:id` | Delete one item | No | When Delete button is used

### Route Return Codes/Values

`GET /health`
- 200 Returns the server's running status

`GET /api/items`
- 200 Returns all items
- 500 Database is down

`POST /api/items`
- 201 Successfully made item
- 400 Bad Request
- 500 Database is down

`GET /api/items/:id`
- 200 Returns requested item
- 404 Item not found
- 500 Database is down

`PUT /api/items/:id`
- 200 Returns updated item
- 400 Bad Request
- 404 Item not found
- 500 Database is down

`PATCH /api/items/:id`
- 200 Returns updated item
- 400 Bad Request
- 404 Item not found
- 500 Database is down

`DELETE /api/items/:id`
- 204 Successfully deleted item
- 404 Item not found
- 500 Database is down

## Graduate Extension

Added the Department column to the database and enabled filtering on it. See 'Routes and Client Connection' section for more.

## Reflection Answers

### 1. What changed when the API moved from in-memory data to Postgres?

Programming-wise SQL became necessary to modify data. User-wise, data persisted between sessions.

### 2. When should you use `PUT` instead of `PATCH`?

Put needs to be an entire item. In some applications it may also be able to create an entirely new 
object instead of overwritting an old one. This could be useful 'recover' old ID numbers... Patch
should only be used to update parts of an object.

### 3. What kinds of validation belong in the API even if the browser client also validates input?

Anything that can attack the database for sure. Remembering that individuals can still use curl or
other methods of communicating are still available. I strongly suspect that the ${} I used to form 
sql queries allows for sql injections. 

But make sure to check anything that effects security and persistence.

### 4. How does the browser client help you test the API differently than `curl` alone?

It makes it easier to test nominal routes for sure. A client designed to allow bad requests would
be doubly powerful to debug and protect the server. 

### 5. If you added an extension, what did you add and why?

I added the department column and filtering by it. It allows the user to view inventories across
organizations by default or narrow into their own department.

## Note
You'll probably notice that this lab was
programmed before the midterm (with the README typed up after). I have learned and continued to
learn some better practices than displayed in the code here.
For example, I programmed the server with the client in mind. Thus, I had to go back and add
error handling and new error codes when curl testing. I also made the client overly convoluted
for directly testing the routes. It does feel nicer from a UX experience than the midterm form,
but I think I want these to display full route complexity for assignment verification purposes
in the future.

## Curl Commands to Start
`curl http://localhost:3000/health`

`curl http://localhost:3000/api/items`

`curl http://localhost:3000/api/items/1`

`curl -X POST http://localhost:3000/api/items -H "Content-Type: application/json" -d '{"name": "Mower", "quantity": 3, "department": "Grounds Keeping"}'`

`curl -X PUT http://localhost:3000/api/items/2 -H "Content-Type: application/json" -d '{"name": "Mower", "quantity": 3, "department": "Grounds Keeping"}'`

`curl -X PATCH http://localhost:3000/api/items/1 -H "Content-Type: application/json" -d '{"name": "Printer"}'`

`curl -X DELETE http://localhost:3000/api/items/3`