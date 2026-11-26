const express = require("express");

const {
    createSeatController, getAllSeatsController, getSeatByIdController,  updateSeatController,
    deleteSeatController
} = require("../controllers/seatController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.post(
    "/",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    createSeatController
);
router.get(
    "/",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    getAllSeatsController
);
  
router.get(
    "/:id",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    getSeatByIdController
);

  router.patch(
    "/:id",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    updateSeatController
);

router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    deleteSeatController
);

module.exports = router;