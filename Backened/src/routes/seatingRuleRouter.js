const express = require("express");

const {
    createSeatingRuleController,
    getAllSeatingRulesController,
    getSeatingRuleByIdController,
    updateSeatingRuleController,
    deleteSeatingRuleController
} = require("../controllers/seatingRuleController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.post(
    "/",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    createSeatingRuleController
);

router.get(
    "/",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    getAllSeatingRulesController
);

router.get(
    "/:id",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    getSeatingRuleByIdController
    

);
router.put(
    "/:id",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    updateSeatingRuleController
);
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    deleteSeatingRuleController
);

module.exports = router;