
const {
    createExam,
    getAllExams,
    getExamById,
    updateExam,
    deleteExam,
    assignCourseToExam,
    assignClassroomToExam
} = require("../services/examService");

// Create Exam
const createExamController = async (req, res) => {
    try {
        const examData = {
            ...req.body,
            examDate: new Date(req.body.examDate),
            startTime: new Date(req.body.startTime),
            endTime: new Date(req.body.endTime),
            createdBy: {
                connect: {
                    id: req.user.userId
                }
            }
        };

        // Validate date values
        const dates = [
            examData.examDate,
            examData.startTime,
            examData.endTime
        ];

        if (dates.some(date => Number.isNaN(date.getTime()))) {
            return res.status(400).json({
                message: "Invalid date or time format"
            });
        }

        if (examData.endTime <= examData.startTime) {
            return res.status(400).json({
                message: "End time must be after start time"
            });
        }

        const exam = await createExam(examData);

        return res.status(201).json({
            message: "Exam created successfully",
            exam
        });
    } catch (error) {
        console.error("Create exam error:", error);

        return res.status(500).json({
            message: "Failed to create exam",
            error: error.message
        });
    }
};

// Get All Exams
const getAllExamsController = async (req, res) => {
    try {
        const exams = await getAllExams();

        return res.status(200).json({
            message: "Exams fetched successfully",
            exams
        });
    } catch (error) {
        console.error("Get all exams error:", error);

        return res.status(500).json({
            message: "Failed to fetch exams",
            error: error.message
        });
    }
};

// Get Exam By ID
const getExamByIdController = async (req, res) => {
    try {
        const exam = await getExamById(req.params.id);

        if (!exam) {
            return res.status(404).json({
                message: "Exam not found"
            });
        }

        return res.status(200).json({
            message: "Exam fetched successfully",
            exam
        });
    } catch (error) {
        console.error("Get exam by ID error:", error);

        return res.status(500).json({
            message: "Failed to fetch exam",
            error: error.message
        });
    }
};

// Update Exam
const updateExamController = async (req, res) => {
    try {
        const examData = { ...req.body };

        // Convert dates only when provided
        for (const field of ["examDate", "startTime", "endTime"]) {
            if (examData[field] !== undefined) {
                examData[field] = new Date(examData[field]);

                if (Number.isNaN(examData[field].getTime())) {
                    return res.status(400).json({
                        message: `Invalid ${field} format`
                    });
                }
            }
        }

        // Do not allow creator or ID to be changed
        delete examData.id;
        delete examData.createdBy;
        delete examData.createdById;

        const exam = await updateExam(req.params.id, examData);

        return res.status(200).json({
            message: "Exam updated successfully",
            exam
        });
    } catch (error) {
        console.error("Update exam error:", error);

        if (error.code === "P2025") {
            return res.status(404).json({
                message: "Exam not found"
            });
        }

        return res.status(500).json({
            message: "Failed to update exam",
            error: error.message
        });
    }
};

// Delete Exam
const deleteExamController = async (req, res) => {
    try {
        const exam = await deleteExam(req.params.id);

        return res.status(200).json({
            message: "Exam deleted successfully",
            exam
        });
    } catch (error) {
        console.error("Delete exam error:", error);

        if (error.code === "P2025") {
            return res.status(404).json({
                message: "Exam not found"
            });
        }

        return res.status(500).json({
            message: "Failed to delete exam",
            error: error.message
        });
    }
};

const assignCourseToExamController = async (req, res) => {
    const { courseId } = req.body;
    if (!courseId) {
        return res.status(400).json({ message: "courseId is required" });
    }

    try {
        const assignment = await assignCourseToExam({
            examId: req.params.id,
            courseId
        });
        return res.status(200).json({
            message: "Course assigned to exam successfully",
            assignment
        });
    } catch (error) {
        console.error("Assign course to exam error:", error);
        return res.status(error.code === "P2025" || error.code === "P2003" ? 404 : 400)
            .json({ message: "Exam or course not found" });
    }
};

const assignClassroomToExamController = async (req, res) => {
    const { classroomId } = req.body;
    if (!classroomId) {
        return res.status(400).json({ message: "classroomId is required" });
    }

    try {
        const assignment = await assignClassroomToExam({
            examId: req.params.id,
            classroomId
        });
        return res.status(200).json({
            message: "Classroom assigned to exam successfully",
            assignment
        });
    } catch (error) {
        console.error("Assign classroom to exam error:", error);
        return res.status(error.code === "P2025" || error.code === "P2003" ? 404 : 400)
            .json({ message: "Exam or classroom not found" });
    }
};

module.exports = {
    createExamController,
    getAllExamsController,
    getExamByIdController,
    updateExamController,
    deleteExamController,
    assignCourseToExamController,
    assignClassroomToExamController
};
