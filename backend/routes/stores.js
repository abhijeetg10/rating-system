const express = require("express");
const pool = require("../config/database");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");

const router = express.Router();


router.get("/", async (req, res) => {
    try {

        const { search } = req.query;

        let sql = `
            SELECT
                stores.id,
                stores.name,
                stores.email,
                stores.address,
                ROUND(AVG(ratings.rating), 1) AS rating
            FROM stores
            LEFT JOIN ratings
                ON stores.id = ratings.store_id
            WHERE 1 = 1
        `;

        const values = [];

        if (search) {
            sql += " AND (stores.name LIKE ? OR stores.address LIKE ?)";
            values.push(`%${search}%`, `%${search}%`);
        }

        sql += `
            GROUP BY
                stores.id,
                stores.name,
                stores.email,
                stores.address
            ORDER BY stores.name
        `;

        const [stores] = await pool.query(sql, values);

        res.json(stores);

    } catch (error) {
        console.log(error.message);
        res.status(500).send("Something went wrong");
    }
});


router.post("/", auth, admin, async (req, res) => {
    try {

        const { name, email, address } = req.body;

        if (!name || !email || !address) {
            return res.status(400).send("All fields are required");
        }

        if (name.length < 20 || name.length > 60) {
            return res.status(400).send("Name must be between 20 and 60 characters");
        }

        if (address.length > 400) {
            return res.status(400).send("Address is too long");
        }

        await pool.query(
            `INSERT INTO stores
            (name, email, address)
            VALUES (?, ?, ?)`,
            [name, email, address]
        );

        res.send("Store added successfully");

    } catch (error) {
        console.log(error.message);
        res.status(500).send("Something went wrong");
    }
});


router.get("/admin/stores", auth, admin, async (req, res) => {
    try {

        const { name, email, address, sort } = req.query;

        let sql = `
            SELECT
                stores.id,
                stores.name,
                stores.email,
                stores.address,
                ROUND(AVG(ratings.rating), 1) AS rating
            FROM stores
            LEFT JOIN ratings
                ON stores.id = ratings.store_id
            WHERE 1 = 1
        `;

        const values = [];

        if (name) {
            sql += " AND stores.name LIKE ?";
            values.push(`%${name}%`);
        }

        if (email) {
            sql += " AND stores.email LIKE ?";
            values.push(`%${email}%`);
        }

        if (address) {
            sql += " AND stores.address LIKE ?";
            values.push(`%${address}%`);
        }

        sql += `
            GROUP BY
                stores.id,
                stores.name,
                stores.email,
                stores.address
        `;

        if (sort === "email") {
            sql += " ORDER BY stores.email";
        } else if (sort === "rating") {
            sql += " ORDER BY rating DESC";
        } else {
            sql += " ORDER BY stores.name";
        }

        const [stores] = await pool.query(sql, values);

        res.json(stores);

    } catch (error) {
        console.log(error.message);
        res.status(500).send("Something went wrong");
    }
});

router.get("/owner/dashboard", auth, async (req, res) => {
    try {
        const [stores] = await pool.query(
            "SELECT id, name FROM stores WHERE owner_id = ?",
            [req.user.id]
        );

        if (stores.length === 0) {
            return res.json({
                store: null,
                average: 0,
                users: []
            });
        }

        const store = stores[0];

        const [[result]] = await pool.query(
            "SELECT ROUND(AVG(rating), 1) AS average FROM ratings WHERE store_id = ?",
            [store.id]
        );

        const [users] = await pool.query(`
            SELECT users.name, users.email, ratings.rating
            FROM ratings
            JOIN users ON ratings.user_id = users.id
            WHERE ratings.store_id = ?
            ORDER BY users.name
        `, [store.id]);

        res.json({
            store,
            average: result.average || 0,
            users
        });

    } catch (error) {
        console.log(error.message);
        res.status(500).send("Something went wrong");
    }
});
module.exports = router;