import { describe, expect, test } from "vitest";
import request from "supertest";
import { createApp, resetState } from "../src/server.js";

async function postJson(path, data) {
    const response = await fetch(`http://127.0.0.1:3000${path}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const body = await response.json();

    return {
        status: response.status,
        body
    };
}

async function putJson(path, data) {
    const response = await fetch(`http://127.0.0.1:3000${path}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const body = await response.json();

    return {
        status: response.status,
        body
    };
}

async function deletePath(path) {
    const response = await fetch(`http://127.0.0.1:3000${path}`, {
        method: "DELETE"
    });

    var body = {};

    if (response.status == "404") {
        body = await response.json();
    }

    return {
        status: response.status,
        body
    };
}

describe("Lab 3 starter", () => {
    test("GET /health returns status ok", async () => {
        const app = createApp();
        resetState();

        const response = await request(app)
            .get("/health")
            .expect(200);

        expect(response.body).toEqual({ status: "ok" });
    });
    test("GET /items returns default items", async () => {
        const app = createApp();
        resetState();

        const response = await request(app)
            .get("/items")
            .expect(200);

        expect(response.body).toEqual({
            items: [
                { id: 1, name: "keyboard", quantity: 10 },
                { id: 2, name: "mouse", quantity: 5 }
            ] });
    });
    test("GET /items/1 returns default item 1", async () => {
        const app = createApp();
        resetState();

        const response = await request(app)
            .get("/items/1")
            .expect(200);

        expect(response.body).toEqual({id: 1, name: "keyboard", quantity: 10 });
    });
    test("GET /items/3 returns error", async () => {
        const app = createApp();
        resetState();

        const response = await request(app)
            .get("/items/3")
            .expect(404);

        expect(response.body).toEqual({ error: "Item not found" });
    });
    test("POST /items good data", async () => {
        const app = createApp();
        resetState();

        const response = await postJson("/items", { "name": "monitor", "quantity": 4 });

        expect(response.status).toBe(201);
        expect(response.body).toEqual({ id: 3, name: "monitor", quantity: 4 });
    });
    test("POST /items bad name", async () => {
        const app = createApp();
        resetState();

        const response = await postJson("/items", { "name": "", "quantity": 4 });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ error:"Invalid Data" });
    });
    test("POST /items bad quantity", async () => {
        const app = createApp();
        resetState();

        const response = await postJson("/items", { "name": "monitor", "quantity": -1 });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ error: "Invalid Data" });
    });
    test("POST /items wrong datatype for name", async () => {
        const app = createApp();
        resetState();

        const response = await postJson("/items", { "name": 4, "quantity": 4 });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ error: "Invalid Type" });
    });
    test("POST /items wrong datatype for quantity", async () => {
        const app = createApp();
        resetState();

        const response = await postJson("/items", { "name": "monitor", "quantity": "Hi" });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ error: "Invalid Type" });
    });
    test("POST /items missing fields", async () => {
        const app = createApp();
        resetState();

        const response = await postJson("/items", { "name": "monitor" });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ error: "Missing Fields" });
    });
    test("PUT /items/1 good data", async () => {
        const app = createApp();
        resetState();

        const response = await putJson("/items/1", { "name": "monitor", "quantity": 4 });

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ id: 1, name: "monitor", quantity: 4 });
    });
    test("PUT /items/1 bad name", async () => {
        const app = createApp();
        resetState();

        const response = await putJson("/items/1", { "name": "", "quantity": 4 });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ error: "Invalid Data" });
    });
    test("PUT /items/1 bad quantity", async () => {
        const app = createApp();
        resetState();

        const response = await putJson("/items/1", { "name": "monitor", "quantity": -1 });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ error: "Invalid Data" });
    });
    test("PUT /items/1 wrong datatype for name", async () => {
        const app = createApp();
        resetState();

        const response = await putJson("/items/1", { "name": 4, "quantity": 4 });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ error: "Invalid Type" });
    });
    test("PUT /items/1 wrong datatype for quantity", async () => {
        const app = createApp();
        resetState();

        const response = await putJson("/items/1", { "name": "monitor", "quantity": "Hi" });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ error: "Invalid Type" });
    });
    test("PUT /items/1 missing fields", async () => {
        const app = createApp();
        resetState();

        const response = await putJson("/items/1", { "name": "monitor" });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ error: "Missing Fields" });
    });
    test("PUT /items/3 non-existent id", async () => {
        const app = createApp();
        resetState();

        const response = await putJson("/items/3", { "name": "monitor", "quantity": 4 });

        expect(response.status).toBe(404);
        expect(response.body).toEqual({ error: "Item not found" });
    });
    test("DELETE /items/1 valid delete", async () => {
        const app = createApp();
        resetState();

        const response = await deletePath("/items/1");

        expect(response.status).toBe(204);

        const check = await request(app).get("/items/1").expect(404);
        expect(check.body).toEqual({ error: "Item not found" });

    });
    test("DELETE /items/3 non-existent id", async () => {
        const app = createApp();
        resetState();

        const response = await deletePath("/items/3");

        expect(response.status).toBe(404);
        expect(response.body).toEqual({ error: "Item not found" });
    });
});