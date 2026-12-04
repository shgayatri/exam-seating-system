const express = require("express");
const router = express.Router();

const {
    createSeatingPlan,
    getSeatingPlan
} = require("../controllers/seatingPlanController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// Opening the generate URL in a browser sends GET; generation must stay POST-only.
router.get("/:examId/generate", (req, res) => {
    res.set("Allow", "POST").status(405).json({
        success: false,
        message: "Seating generate karne ke liye exam page par 'Generate Seating' button dabayein. Is endpoint ko POST request chahiye."
    });
});

// POST /api/seating-plan/:examId/generate
router.post(
    "/:examId/generate",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    createSeatingPlan
);

// GET /api/seating-plan/:examId
router.get(
    "/:examId",
    authMiddleware,
    getSeatingPlan
);

module.exports = router;