import express from "express";

// Starter data. This data is stored in memory and will reset when the
// server restarts.
let nextId = 3;
let items = [
    { id: 1, name: "keyboard", quantity: 10 },
    { id: 2, name: "mouse", quantity: 5 }
];

export function resetState() {
    nextId = 3;
    items = [
        { id: 1, name: "keyboard", quantity: 10 },
        { id: 2, name: "mouse", quantity: 5 }
    ];
}

export function createApp() {
    const app = express();

    app.use(express.json());

    app.get("/health", (req, res) => {
        res.json({ status: "ok" });
    });

    app.get("/items", (req, res) => {
        res.status(200).json({ items })
    });

    app.get("/items/:id", (req, res) => {
        const req_id = req.params.id;
        for (const item of items) {
            if (item.id == req_id) {
                res.status(200).json(item);
                return;
            }
        }
        res.status(404).json({ error: "Item not found" });
    });

    app.post("/items", (req, res) => {
        const inData = req.body;

        if (!(Object.hasOwn(inData, "name") &&
                Object.hasOwn(inData, "quantity"))) {
            res.status(400).json({ error: "Missing Fields" })
            return
        }

        if (!((typeof inData.name) == 'string' &&
                (typeof inData.quantity) == 'number')) {
            res.status(400).json({ error: "Invalid Type" })
            return
            }

        if (inData.name == "" || inData.quantity < 0) {
            res.status(400).json({ error: "Invalid Data" })
            return
        }
        var newItem = { id: nextId, name: inData.name, quantity: inData.quantity };
        items.push(newItem);
        nextId++;
        res.status(201).json(newItem)
    });

    app.put("/items/:id", (req, res) => {
        const req_id = req.params.id;
        const inData = req.body;

        if (!(Object.hasOwn(inData, "name") &&
            Object.hasOwn(inData, "quantity"))) {
            res.status(400).json({ error: "Missing Fields" })
            return
        }

        if (!((typeof inData.name) == 'string' &&
            (typeof inData.quantity) == 'number')) {
            res.status(400).json({ error: "Invalid Type" })
            return
        }

        if (inData.name == "" || inData.quantity < 0) {
            res.status(400).json({ error: "Invalid Data" })
            return
        }

        for (const item of items) {
            if (item.id == req_id) {
                item.name = inData.name;
                item.quantity = inData.quantity;
                res.status(200).json(item);
                return;
            }
        }
        res.status(404).json({ error: "Item not found" });
    });

    app.delete("/items/:id", (req, res) => {
        const req_id = req.params.id;
        var idx = -1;

        for (const item of items) {
            if (item.id == req_id) {
                idx = items.indexOf(item)
            }
        }

        if (idx == -1) {
            res.status(404).json({ error: "Item not found" });
        } else {
            items.splice(idx, 1);
            res.status(204).end();
        }
    });

    app.use((req, res) => {
        res.status(404).json({ error: "Not found" });
    });

    return app;
}

const isMainModule = true; // process.argv[1] === new URL(import.meta.url).pathname; // The paths aren't the same on Windows!!!

if (isMainModule) {
    const PORT = process.env.PORT || 3000;
    const app = createApp();

    app.listen(PORT, () => {
        console.log(`Lab 3 REST API listening on port ${PORT}`);
    });
}
