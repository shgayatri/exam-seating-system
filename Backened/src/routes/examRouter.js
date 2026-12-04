const express = require("express");

const {
    createExamController,
    getAllExamsController,
    getExamByIdController,
    updateExamController,
    deleteExamController,
    assignCourseToExamController,
    assignClassroomToExamController
} = require("../controllers/examController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { createAndAssignClassroomController } = require("../controllers/classroomController");

const router = express.Router();

router.post(
    "/:id/classrooms/new",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    createAndAssignClassroomController
);
router.post(
    "/:id/courses",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    assignCourseToExamController
);
router.post(
    "/:id/classrooms",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    assignClassroomToExamController
);

router.post(
    "/",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    createExamController
);

router.get(
    "/",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    getAllExamsController
);

router.get(
    "/:id",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    getExamByIdController
);

 router.patch(
    "/:id",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    updateExamController
);
   
  router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    deleteExamController
);
   

module.exports = router;