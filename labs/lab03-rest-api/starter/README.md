# Lab 3 REST API

## How to Run

```bash
npm install
npm run server
```

The server runs on:

```text
http://localhost:3000
```

## How to Test

```bash
npm test
```

## API Routes

| Method | Route | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/items` | Return all items |
| GET | `/items/:id` | Return one item |
| POST | `/items` | Create one item |
| PUT | `/items/:id` | Update one item |
| DELETE | `/items/:id` | Delete one item |

### `GET /health`
observes the health of the server

returns:
- 200: returns with status ok

### `GET /items`
observes the array of items

returns:
- 200: returns the array of items

### `GET /items/:id`
observes the item that matches the supplied id

returns:
- 200: returns with the item data
- 404: Item not found

### `POST /items`
makes a new item

needs a body containing a 'name' and 'quantity'

returns:
- 201: returns the new item data
- 400: Missing Fields: Does not have required body (data)
- 400: Invalid Type: Types in the body are not correct
- 400: Invalid Data: Values in the body fall outside the acceptable range

### `PUT /items/:id`
updates the item that matches the supplied id

needs a body containing a 'name' and 'quantity'

returns:
- 201: returns the new item data
- 400: Missing Fields: Does not have required body (data)
- 400: Invalid Type: Types in the body are not correct
- 400: Invalid Data: Values in the body fall outside the acceptable range
- 404: Item not found

### `DELETE /items/:id`
deletes the item that matches the supplied id

returns:
- 200: item deleted
- 404: Item not found

## Reflection Answers

### 1. What makes this API more REST-like than the previous HTTP/JSON lab?

The biggest change is the interface that is implemented here. 
It forces a strict set of functionality on the server so that 
a client generally knows what to look for. The design from a
an architectural viewpoint is simple enough that there isn't 
much change other than how we describe the pieces. We now are
viewing the server as a hierarchy of resources.

### 2. What is the purpose of a route parameter such as `/items/:id`?

The purpose is to identify the resource as part of the structure of the server.
With this the server diagram might look like:

```text
{server}
└── items/
    ├── item_id_1/
    ├── item_id_2/
   ...
    └── item_id_n/
```

Of course it is still used to find the requested item in a literal sense.

### 3. Why should `POST`, `PUT`, and `DELETE` use different HTTP methods?

It allows the server to differentiate between intent without expanding the
amount of functions into an unreasonable number. They also dictate what
responses are expected.

### 4. What is the difference between a `400` error and a `404` error?

400 is a formatting error on the clients end. The resource the client 
is accessing is there but can't understand the clients attempt at
communication. The client might try again in a different format.

404 is a resource not found error. It means that the client's request
cannot be serviced regardless of the body since there is nothing to
receive it. The client should then search for the desired functionality
under a different URL if it even exists in the first place.

### 5. How does the OpenAPI file relate to your Express server code?

The OpenAPI yaml file describes the interface provided by the Express Server.
It can be used by various tools to test the server manually and automatically.
Furthermore, if it was done ahead of time, it could be used to generate a
skeleton.

## Graduate Extension

The graduate extension is extra validation for Request with bodies. 
Please the sections that contain return codes 400 for type and range checking.
