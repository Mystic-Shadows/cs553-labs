import express from "express";
import cors from "cors";
import pg from "pg";

const { Pool } = pg;

const PORT = process.env.PORT || 3000;

console.log(process.env.PGHOST ?? "127.0.0.1")
console.log(Number(process.env.PGPORT ?? 5434))
console.log(process.env.PGDATABASE ?? "lab05")
console.log(process.env.PGUSER ?? "postgres")
console.log(process.env.PGPASSWORD ?? "postgres")

const pool = new Pool({
    host: process.env.PGHOST ?? "127.0.0.1",
    port: Number(process.env.PGPORT ?? 5434),
    database: process.env.PGDATABASE ?? "lab05",
    user: process.env.PGUSER ?? "postgres",
    password: process.env.PGPASSWORD ?? "postgres"
    //connectionString: "postgresql://postgres:postgres@localhost:5433/lab05-postgres"
});

export function createApp() {
    const app = express();

    app.use(express.json());

    app.use(cors({
        origin: [
            "http://localhost:5173",
            "http://127.0.0.1:5173"
        ]
    }));

    app.get("/health", async (req, res) => {
        try {
            await pool.query("SELECT 1");
            res.json({ status: "ok" });
        } catch (error) {
            console.error("Health check failed:", error);
            res.status(500).json({
                status: "error",
                message: "Database connection failed."
            });
        }
    });

    // Starter route: return every item from the database.
    app.get("/api/items", async (req, res) => {

        const department = req.query?.department?.trim();

        console.log(`GET department=${department}`);

        var query = `
        SELECT id, name, quantity, department
        FROM items
        ORDER BY id ASC
      `

        if (department) {
            query = `
        SELECT id, name, quantity, department
        FROM items
        WHERE department = '${department}'
        ORDER BY id ASC
      `
        }

        try {
            const result = await pool.query(query);

            res.status(200).json({ items: result.rows });
        } catch (error) {
            console.error("Failed to load items:", error);
            res.status(500).json({
                error: "Internal Server Error",
                message: "Failed to load items."
            });
        }
    });

    // Starter route: create one item so the client can demonstrate a write.
    app.post("/api/items", async (req, res) => {
        const name = req.body?.name?.trim();
        const department = req.body?.department?.trim();
        const quantity = Number(req.body?.quantity);

        console.log(`POST name=${name} department=${department} quantity=${quantity}`);

        if (!name || !department || !Number.isInteger(quantity) || quantity < 0) {
            return res.status(400).json({
                error: "Bad Request",
                message: "A name, department, and non-negative integer quantity are required."
            });
        }

        try {
            const result = await pool.query(
                `
          INSERT INTO items (name, quantity, department)
          VALUES ($1, $2, $3)
          RETURNING id, name, quantity, department
        `,
                [name, quantity, department]
            );

            res.status(201).json({ item: result.rows[0] });
        } catch (error) {
            console.error("Failed to add item:", error);
            res.status(500).json({
                error: "Internal Server Error",
                message: "Failed to add item."
            });
        }
    });

    // TODO: Return one item by ID.
    app.get("/api/items/:id", async (req, res) => {
        const id = req.params.id;
        const department = req.query?.department?.trim();

        console.log(`GET:${id} department=${department}`);

        var query = `
        SELECT id, name, quantity, department
        FROM items
        WHERE id=${id}
      `

        if (department) {
            query = `
        SELECT id, name, quantity, department
        FROM items
        WHERE department='${department}' AND id=${id}
      `
        }

        try {
            const result = await pool.query(query);

            if (result.rows.length == 0) {
                res.status(404).json({ error: "Item not found" });
            } else {
                res.status(200).json({ items: result.rows });
            }
        } catch (error) {
            console.error("Failed to load item:", error);
            res.status(500).json({
                error: "Internal Server Error",
                message: "Failed to load item."
            });
        }

    });

    // Replace one item by ID.
    app.put("/api/items/:id", async (req, res) => {
        const id = req.params.id;
        const name = req.body?.name?.trim();
        const department = req.body?.department?.trim();
        const quantity = Number(req.body?.quantity);

        console.log(`PUT:${id} name=${name} department=${department} quantity=${quantity}`);

        if (!name || !department || !Number.isInteger(quantity) || quantity < 0) {
            return res.status(400).json({
                error: "Bad Request",
                message: "A name, department, and non-negative integer quantity are required."
            });
        }

        try {
            const result = await pool.query(
                `
          UPDATE items
          SET name='${name}', department='${department}', quantity=${quantity}
          WHERE id=${id}
          RETURNING id, name, quantity, department
        `,
            );
            if (result.rows.length == 0) {
                res.status(404).json({ error: "Item not found" });
            } else {
                res.status(200).json({ item: result.rows[0] });
            }
            
        } catch (error) {
            console.error("Failed to put item:", error);
            res.status(500).json({
                error: "Internal Server Error",
                message: "Failed to put item."
            });
        }
    });

    // Partially update one item by ID.
    app.patch("/api/items/:id", async (req, res) => {
        const id = req.params.id;
        const name = req.body?.name?.trim();
        const department = req.body?.department?.trim();
        const quantity = Number(req.body?.quantity);

        console.log(`PATCH:${id} name=${name} department=${department} quantity=${quantity}`);

        if (!name && !department && (!Number.isInteger(quantity) || quantity < 0)) {
            return res.status(400).json({
                error: "Bad Request",
                message: "A name, department, or non-negative integer quantity is required."
            });
        }

        var query = `UPDATE items SET`
        var needsComma = false;

        if (name) {
            query += ` name='${name}'`
            needsComma = true;
        }

        if (department) {
            if (needsComma) { query += `,`; }
            query += ` department='${department}'`
            needsComma = true;
        }

        if (quantity && Number.isInteger(quantity) && quantity < 0) {
            if (needsComma) { query += `,`; }
            query += ` quantity=${quantity}`
        }

        query += ` WHERE id=${id} RETURNING id, name, quantity, department`

        try {
            const result = await pool.query(query);

            if (result.rows.length == 0) {
                res.status(404).json({ error: "Item not found" });
            } else {
                res.status(200).json({ item: result.rows[0] });
            }
        } catch (error) {
            console.error("Failed to patch items:", error);
            res.status(500).json({
                error: "Internal Server Error",
                message: "Failed to patch items."
            });
        }
    });

    // Delete one item by ID.
    app.delete("/api/items/:id", async (req, res) => {
        const id = req.params.id;

        console.log(`DELETE:${id}`);

        var query = `DELETE FROM items WHERE id=${id}`

        try {
            const repsonse = await pool.query(query);
            if (repsonse.rowCount == 0) {
                res.status(404).json({ error: "Item not found" });
            } else {
                res.status(204).end();
            }
        } catch (error) {
            console.error("Failed to delete item:", error);
            res.status(500).json({
                error: "Internal Server Error",
                message: "Failed to delete item."
            });
        }
    });

    app.use((req, res) => {
        res.status(404).json({ error: "Not found" });
    });

    return app;
}

export async function initializeDatabase() {
    await pool.query(`
    CREATE TABLE IF NOT EXISTS items (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity >= 0),
      department TEXT NOT NULL DEFAULT 'NA'
    )
  `);

    const { rows } = await pool.query("SELECT COUNT(*)::int AS count FROM items");

    if (rows[0].count === 0) {
        await pool.query(
            `
        INSERT INTO items (name, quantity, department)
        VALUES ($1, $2, $3), ($4, $5, $6), ($7, $8, $9)
      `,
            ["Keyboard", 10, "IT", "Mouse", 5, "IT", "Monitor", 3, "IT"]
        );
    }
}

if (true) {
    const app = createApp();

    initializeDatabase()
        .then(() => {
            app.listen(PORT, () => {
                console.log(`Lab 5 API listening on http://localhost:${PORT}`);
            });
        })
        .catch((error) => {
            console.error("Server startup failed:", error);
            process.exit(1);
        });
}
