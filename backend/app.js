require("dotenv").config();

const express = require("express");
const cors = require("cors");

const pool = require("./config/database");

const usersRoutes = require("./routes/users");
const ratingsRoutes = require("./routes/ratings");
const storesRoutes = require("./routes/stores");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
    res.send("Express server is working");
});

app.use("/users", usersRoutes);
app.use("/ratings", ratingsRoutes);
app.use("/stores", storesRoutes);

app.listen(PORT, async () => {

    console.log(`Server running on port ${PORT}`);

    try {
        await pool.query("SELECT 1");
        console.log("Database connected");
    } catch (error) {
        console.log("Database connection failed");
        console.log(error.message);
    }
});