const express = require("express");
const pool = require("../config/database");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");
const jwt = require("jsonwebtoken");

const router = express.Router();

router.post("/signup", async (req, res) => {
    try {
        const { name, email, password, address } = req.body;

        if (!name || !email || !password || !address) {
            return res.status(400).send("All fields are required");
        }

        if (name.length < 20 || name.length > 60) {
            return res.status(400).send("Name must be between 20 and 60 characters");
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).send("Invalid email format");
        }

        if (address.length > 400) {
            return res.status(400).send("Address is too long");
        }

        if (password.length < 8 || password.length > 16) {
            return res.status(400).send("Password must be between 8 and 16 characters");
        }

        if (!/[A-Z]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
            return res.status(400).send(
                "Password must contain one uppercase letter and one special character"
            );
        }

        const [oldUser] = await pool.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (oldUser.length > 0) {
            return res.status(400).send("Email already exists");
        }

        await pool.query(
            "INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)",
            [name, email, password, address, "user"]
        );

        res.send("Signup successful");

    } catch (error) {
        console.log(error.message);
        res.status(500).send("Something went wrong");
    }
});


router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const [users] = await pool.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (users.length === 0) {
            return res.status(400).send("User not found");
        }

        const user = users[0];

        if (password !== user.password) {
            return res.status(400).send("Wrong password");
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        );

        res.json({
            message: "Login successful",
            token
        });

    } catch (error) {
        console.log(error.message);
        res.status(500).send("Something went wrong");
    }
});


router.put("/password", auth, async (req, res) => {
    try {
        const { password } = req.body;

        if (
            password.length < 8 ||
            password.length > 16 ||
            !/[A-Z]/.test(password) ||
            !/[^A-Za-z0-9]/.test(password)
        ) {
            return res.status(400).send("Invalid password");
        }

        await pool.query(
            "UPDATE users SET password = ? WHERE id = ?",
            [password, req.user.id]
        );

        res.send("Password updated successfully");

    } catch (error) {
        console.log(error.message);
        res.status(500).send("Something went wrong");
    }
});


router.get("/admin/users", auth, admin, async (req, res) => {
    try {

        const { name, email, address, role, sort } = req.query;

        let sql = `
            SELECT 
                users.id, 
                users.name, 
                users.email, 
                users.address, 
                users.role,
                (SELECT ROUND(AVG(ratings.rating), 1) 
                 FROM stores 
                 JOIN ratings ON stores.id = ratings.store_id 
                 WHERE stores.owner_id = users.id) AS rating
            FROM users
            WHERE 1 = 1
        `;

        const values = [];

        if (name) {
            sql += " AND name LIKE ?";
            values.push(`%${name}%`);
        }

        if (email) {
            sql += " AND email LIKE ?";
            values.push(`%${email}%`);
        }

        if (address) {
            sql += " AND address LIKE ?";
            values.push(`%${address}%`);
        }

        if (role) {
            sql += " AND role = ?";
            values.push(role);
        }

        if (sort === "email") {
            sql += " ORDER BY email";
        } else if (sort === "role") {
            sql += " ORDER BY role";
        } else {
            sql += " ORDER BY name";
        }

        const [users] = await pool.query(sql, values);

        res.json(users);

    } catch (error) {
        console.log(error.message);
        res.status(500).send("Something went wrong");
    }
});


router.post("/admin/users", auth, admin, async (req, res) => {
    try {

        const { name, email, password, address, role } = req.body;

        if (!name || !email || !password || !address || !role) {
            return res.status(400).send("All fields are required");
        }

        if (name.length < 20 || name.length > 60) {
            return res.status(400).send("Name must be between 20 and 60 characters");
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).send("Invalid email format");
        }

        if (address.length > 400) {
            return res.status(400).send("Address is too long");
        }

        if (password.length < 8 || password.length > 16) {
            return res.status(400).send("Password must be between 8 and 16 characters");
        }

        if (!/[A-Z]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
            return res.status(400).send("Password must contain one uppercase letter and one special character");
        }

        const [oldUser] = await pool.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (oldUser.length > 0) {
            return res.status(400).send("Email already exists");
        }

        await pool.query(
            `INSERT INTO users
            (name, email, password, address, role)
            VALUES (?, ?, ?, ?, ?)`,
            [name, email, password, address, role]
        );

        res.send("User added successfully");

    } catch (error) {
        console.log(error.message);
        res.status(500).send("Something went wrong");
    }
});


router.get("/admin/count", auth, admin, async (req, res) => {
    try {

        const [[users]] = await pool.query(
            "SELECT COUNT(*) AS total FROM users"
        );

        const [[stores]] = await pool.query(
            "SELECT COUNT(*) AS total FROM stores"
        );

        const [[ratings]] = await pool.query(
            "SELECT COUNT(*) AS total FROM ratings"
        );

        res.json({
            users: users.total,
            stores: stores.total,
            ratings: ratings.total
        });

    } catch (error) {
        console.log(error.message);
        res.status(500).send("Something went wrong");
    }
});


router.get("/", async (req, res) => {
    try {
        const [users] = await pool.query(
            "SELECT id, name, email, address, role FROM users"
        );

        res.json(users);

    } catch (error) {
        console.log(error.message);
        res.status(500).send("Something went wrong");
    }
});


module.exports = router;