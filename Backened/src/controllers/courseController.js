const {
    createCourse,
    getAllCourses,
    updateCourse,
    deleteCourse
} = require("../services/courseService");

const createCourseController = async (req, res) => {
    const { courseCode, courseName } = req.body;
    if (!courseCode || !courseName) {
        return res.status(400).json({ message: "Course code and name are required" });
    }

    try {
        const course = await createCourse(req.body);
        return res.status(201).json({ message: "Course created successfully", course });
    } catch (error) {
        console.error("Create course error:", error);
        return res.status(error.code === "P2002" ? 409 : 400).json({
            message: error.code === "P2002" ? "Course code already exists" : error.message
        });
    }
};

const getAllCoursesController = async (req, res) => {
    try {
        const courses = await getAllCourses();
        return res.status(200).json({ message: "Courses fetched successfully", courses });
    } catch (error) {
        console.error("Get courses error:", error);
        return res.status(500).json({ message: "Failed to fetch courses" });
    }
};

const updateCourseController = async (req, res) => {
    try {
        const course = await updateCourse(req.params.id, req.body);
        return res.status(200).json({ message: "Course updated successfully", course });
    } catch (error) {
        console.error("Update course error:", error);
        return res.status(error.code === "P2025" ? 404 : error.code === "P2002" ? 409 : 400)
            .json({ message: error.code === "P2025" ? "Course not found" : error.message });
    }
};

const deleteCourseController = async (req, res) => {
    try {
        const course = await deleteCourse(req.params.id);
        return res.status(200).json({ message: "Course deleted successfully", course });
    } catch (error) {
        console.error("Delete course error:", error);
        return res.status(error.code === "P2025" ? 404 : 409).json({
            message: error.code === "P2025"
                ? "Course not found"
                : "Course is in use by students or exams and cannot be deleted"
        });
    }
};

module.exports = {
    createCourseController,
    getAllCoursesController,
    updateCourseController,
    deleteCourseController
};
