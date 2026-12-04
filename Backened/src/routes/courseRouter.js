const express = require("express");
const {
    createCourseController,
    getAllCoursesController,
    updateCourseController,
    deleteCourseController
} = require("../controllers/courseController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();
const adminOnly = [authMiddleware, roleMiddleware("EXAM_ADMIN")];

router.post("/", ...adminOnly, createCourseController);
router.get("/", ...adminOnly, getAllCoursesController);
router.patch("/:id", ...adminOnly, updateCourseController);
router.delete("/:id", ...adminOnly, deleteCourseController);

module.exports = router;
