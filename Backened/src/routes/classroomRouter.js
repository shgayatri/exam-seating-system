const express = require("express");

const {
    createClassroomController ,getAllClassroomsController,getClassroomByIdController,updateClassroomController,deleteClassroomController

} = require("../controllers/classroomController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.post(
    "/",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    createClassroomController
);
  
 router.get(
    "/",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    getAllClassroomsController
);

router.get(
    "/:id",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    getClassroomByIdController
);

router.patch(
    "/:id",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    updateClassroomController
);

router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    deleteClassroomController
);

module.exports = router;