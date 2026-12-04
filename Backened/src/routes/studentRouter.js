const express = require("express");
const multer = require("multer");

const {
    importStudentsController,
    createStudentController,
    getAllStudentsController,
    getStudentByIdController,
    updateStudentController,
    deleteStudentController
} = require("../controllers/studentController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 }
});

const handleStudentUpload = (req, res, next) => {
    upload.single("file")(req, res, (error) => {
        if (!error) return next();
        const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
        return res.status(status).json({
            message: status === 413
                ? "File maximum 5 MB ki honi chahiye."
                : "File upload nahi ho paayi."
        });
    });
};

router.post(
    "/import",
    authMiddleware,
    roleMiddleware("EXAM_ADMIN"),
    handleStudentUpload,
    importStudentsController
);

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