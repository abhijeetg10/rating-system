const jwt = require("jsonwebtoken");

function auth(req, res, next) {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).send("No token");
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;

        next();
    } catch (error) {
        console.log(error.message);
        res.status(401).send("Invalid token");
    }
}

module.exports = auth;