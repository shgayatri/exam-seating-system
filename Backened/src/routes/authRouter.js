const express = require("express");
const { register, login } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.post(
    "/register",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    register
);

router.post("/login", login);

router.get("/profile", authMiddleware, (req, res) => {
    res.json({
        message: "Profile accessed successfully",
        user: req.user
    });
});

router.get(
    "/admin-test",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    (req, res) => {
        res.json({
            message: "Welcome Exam Admin"
        });
    }
);

module.exports = router;