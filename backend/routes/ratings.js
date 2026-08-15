const express = require("express");
const pool = require("../config/database");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");

const router = express.Router();


router.post("/", auth, async (req, res) => {
    try {

        const { store_id, rating } = req.body;

        if (rating < 1 || rating > 5) {
            return res.status(400).send("Rating must be between 1 and 5");
        }

        const [oldRating] = await pool.query(
            "SELECT id FROM ratings WHERE user_id = ? AND store_id = ?",
            [req.user.id, store_id]
        );

        if (oldRating.length > 0) {

            await pool.query(
                "UPDATE ratings SET rating = ? WHERE user_id = ? AND store_id = ?",
                [rating, req.user.id, store_id]
            );

            return res.send("Rating updated successfully");
        }

        await pool.query(
            "INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)",
            [req.user.id, store_id, rating]
        );

        res.send("Rating added successfully");

    } catch (error) {
        console.log(error.message);
        res.status(500).send("Something went wrong");
    }
});


router.get("/my", auth, async (req, res) => {
    try {

        const [ratings] = await pool.query(`
            SELECT
                ratings.id,
                ratings.store_id,
                ratings.rating,
                stores.name AS store_name
            FROM ratings
            JOIN stores
                ON ratings.store_id = stores.id
            WHERE ratings.user_id = ?
        `, [req.user.id]);

        res.json(ratings);

    } catch (error) {
        console.log(error.message);
        res.status(500).send("Something went wrong");
    }
});


router.get("/admin/ratings", auth, admin, async (req, res) => {
    try {

        const [ratings] = await pool.query(`
            SELECT
                ratings.id,
                users.name AS user_name,
                users.email,
                stores.name AS store_name,
                ratings.rating
            FROM ratings
            JOIN users
                ON ratings.user_id = users.id
            JOIN stores
                ON ratings.store_id = stores.id
            ORDER BY ratings.id DESC
        `);

        res.json(ratings);

    } catch (error) {
        console.log(error.message);
        res.status(500).send("Something went wrong");
    }
});


module.exports = router;