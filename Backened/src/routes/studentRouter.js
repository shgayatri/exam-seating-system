const express = require("express");

const {
    createStudentController,
    getAllStudentsController,
    getStudentByIdController,
    updateStudentController,
    deleteStudentController
} = require("../controllers/studentController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.post(
    "/",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    createStudentController
);

router.get(
    "/",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    getAllStudentsController
);
     router.get(
    "/:id",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    getStudentByIdController
);

  router.patch(
    "/:id",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    updateStudentController
);

   router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    deleteStudentController
);

module.exports = router;