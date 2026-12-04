const express = require("express");
const router = express.Router();

const {
    createSeatingPlan,
    getSeatingPlan
} = require("../controllers/seatingPlanController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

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